#!/bin/bash
# scripts/set_secrets.sh: gives this project's repository on GitHub what the release workflow signs with. Each secret is
# tried against Apple or Microsoft first and only then sent; nothing is written to the disk. Needs gh, signed in as someone
# who may change the repository's settings. Run it again to replace a secret; mac or windows sets that half alone.
#
#   scripts/set_secrets.sh <owner/repository> mac <DeveloperIDApplication.p12> <AuthKey_XXXXXXXXXX.p8>
#   scripts/set_secrets.sh <owner/repository> windows
set -euo pipefail
repository=${1:?owner/repository}
part=${2:?mac or windows}

function ask() {
	read -r -p "$1: " answer
}

function ask_hidden() {
	read -r -s -p "$1 (not shown): " answer
	echo
}

function send() {
	printf %s "$2" | gh secret set "$1" --repo "$repository"
}

function set_mac() {
	local certificate=$1 key=$2 key_id password issuer
	key_id=$(basename "$key" .p8 | sed -E 's/^AuthKey_([A-Z0-9]+).*/\1/')
	ask_hidden "Password of $(basename "$certificate")"
	password=$answer
	printf '%s\n' "$password" | /usr/bin/openssl pkcs12 -in "$certificate" -passin stdin -nokeys -clcerts | /usr/bin/openssl x509 -noout -subject -enddate
	echo "✓ the certificate opens"
	ask "Issuer ID (App Store Connect, Users and Access, Integrations: above the list of keys)"
	issuer=$answer
	xcrun notarytool history --key "$key" --key-id "$key_id" --issuer "$issuer" > /dev/null
	echo "✓ Apple's notary takes the key $key_id"
	send BUILD_CERTIFICATE_BASE64 "$(base64 -i "$certificate")"
	send P12_PASSWORD "$password"
	send KEYCHAIN_PASSWORD "$(openssl rand -hex 20)"
	send APP_STORE_CONNECT_KEY_ID "$key_id"
	send APP_STORE_CONNECT_ISSUER_ID "$issuer"
	send APP_STORE_CONNECT_PRIVATE_KEY "$(cat "$key")"
}

function set_windows() {
	local tenant client secret
	ask "Directory (tenant) ID"
	tenant=$answer
	ask "Application (client) ID"
	client=$answer
	ask_hidden "Client secret, its Value"
	secret=$answer
	printf %s "$secret" | curl --silent --show-error --fail --output /dev/null \
		--data-urlencode "client_id=$client" --data-urlencode "client_secret@-" --data "grant_type=client_credentials" \
		--data-urlencode "scope=https://codesigning.azure.net/.default" \
		"https://login.microsoftonline.com/$tenant/oauth2/v2.0/token"
	echo "✓ Microsoft takes the secret"
	send AZURE_TENANT_ID "$tenant"
	send AZURE_CLIENT_ID "$client"
	send AZURE_CLIENT_SECRET "$secret"
}

if [ "$part" = mac ]; then
	set_mac "${3:?the .p12}" "${4:?the .p8}"
else
	set_windows
fi
gh secret list --repo "$repository"
