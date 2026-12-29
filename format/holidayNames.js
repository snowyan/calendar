// format/holidayNames.js: names of holidays that mean the same, a line each: in several countries the day then says it once.
// Only names on the same day are ever compared, so "Labour Day" may stand for May's and for September's.
const SAME = [
	"New Year's Day, Neujahr, Neujahrstag, Nieuwjaar, Nieuwjaarsdag, Confraternização Universal, 元旦, 元日, Nový rok, Nytårsdag, Uudenvuodenpäivä, Jour de l'an, Capodanno, Año Nuevo, Første nyttårsdag, Nowy Rok, Ano Novo, 신정연휴, Nyårsdagen, Yılbaşı",
	"Epiphany, Heilige Drei Könige, Loppiainen, Epifania, Święto Trzech Króli, Epifanía del Señor, Trettondedag jul",
	"Chinese New Year, Chinese New Year (observed), 春节, 설날",
	"春节（补假）, 설날 대체 휴일",
	"Eid al-Fitr, Id-ul-Fitr, Hari Raya Puasa, Ramazan Bayramı",
	"Eid al-Adha, Id-ul-Zuha (Bakrid), Hari Raya Haji, Kurban Bayramı",
	"Maundy Thursday, Skærtorsdag, Skjærtorsdag",
	"Good Friday, Sexta-feira Santa, Velký pátek, Langfredag, Pitkäperjantai, Karfreitag, Goede vrijdag, Viernes Santo, Långfredagen",
	"Easter Sunday, Pasen, Påskedag, Pääsiäispäivä, Pasqua, Eerste paasdag, Første påskedag, Niedziela Wielkanocna, Páscoa, Påskdagen",
	"Easter Monday, Ostermontag, Paasmaandag, Velikonoční pondělí, Anden påskedag, Toinen pääsiäispäivä, Lundi de Pâques, Lunedì dell'Angelo, Tweede paasdag, Andre påskedag, Poniedziałek Wielkanocny, Annandag påsk",
	"Labour Day, Labor Day, Staatsfeiertag, Dag van de Arbeid, Dia do Trabalhador, 劳动节, Svátek práce, Vappu, Fête du Travail, Erster Mai, Festa del Lavoro, Día del Trabajo, Arbeidernes dag, Święto Państwowe, 노동절, Fiesta del Trabajo, Första maj, Emek ve Dayanışma Günü",
	"劳动节（补假）, 노동절 대체 휴일",
	"May Day, May Bank Holiday",
	"Ascension Day, Christi Himmelfahrt, O. L. H. Hemelvaart, Kristi himmelfartsdag, Helatorstai, Ascension, Hemelvaartsdag, Kristi himmelsfärdsdag, Auffahrt",
	"Victory Day, Den vítězství, Fête de la Victoire",
	"Whit Sunday, Pinksteren, Pinsedag, Helluntaipäivä, Eerste pinksterdag, Første pinsedag, Zielone Świątki, Pingstdagen",
	"Whit Monday, Pfingstmontag, Pinkstermaandag, Anden pinsedag, Lundi de Pentecôte, Tweede pinksterdag, Andre pinsedag",
	"Vesak Day, Buddha Purnima",
	"Corpus Christi, Fronleichnam, Dzień Bożego Ciała, Corpo de Deus",
	"Midsummer Day, Juhannuspäivä, Midsommardagen",
	"Assumption Day, Mariä Himmelfahrt, O. L. V. Hemelvaart, Assomption, Assunzione della Beata Vergine Maria, Wniebowzięcie Najświętszej Marii Panny, Assunção de Nossa Senhora",
	"中秋节, 추석",
	"All Saints' Day, Allerheiligen, Toussaint, Ognissanti, Uroczystość Wszystkich Świętych, Dia de Todos os Santos, Todos los Santos, Pyhäinpäivä, Alla helgons dag",
	"Armistice Day, Wapenstilstand, Armistice",
	"Immaculate Conception, Mariä Empfängnis, Immacolata Concezione, Imaculada Conceição, Inmaculada Concepción",
	"Christmas Eve, Štědrý den, Jouluaatto, Wigilia Bożego Narodzenia",
	"Christmas Day, Christmas, Christtag, Kerstmis, Natal, 1. svátek vánoční, Juledag, Joulupäivä, Noël, Erster Weihnachtstag, Natale, Navidad, Eerste kerstdag, Første juledag, Boże Narodzenie (pierwszy dzień), Dia de Natal, 기독탄신일, Natividad del Señor, Juldagen, Weihnachten",
	"Boxing Day, Saint Stephen's Day, Stephanstag, 2. svátek vánoční, Anden juledag, Tapaninpäivä, Zweiter Weihnachtstag, Santo Stefano, Tweede kerstdag, Andre juledag, Boże Narodzenie (drugi dzień), Annandag jul",
	"Christmas Day (observed), 기독탄신일 대체 휴일",
]
const MEANINGS = Object.fromEntries(
	SAME.flatMap((line) => line.split(", ").map((name) => [name.toLowerCase(), line])),
)

function meaningOf(name) {
	return MEANINGS[name.toLowerCase()] ?? name.toLowerCase()
}

// a day's holidays, each meaning once, by the name of the country that stands first in the file; the others are named
// with it. "Andre pinsedag; Grunnlovsdag" are two: what is not said yet stays
export function withoutRepeats(holidays) {
	const said = {}
	const kept = []
	for (const holiday of holidays) {
		const names = holiday.title.split("; ")
		const fresh = names.filter((name) => name === "" || said[meaningOf(name)] === undefined)
		const shown = { ...holiday, title: fresh.join("; ") }
		for (const name of names) {
			const first = said[meaningOf(name)]
			if (first === undefined) {
				said[meaningOf(name)] = shown
			} else if (!first.country.split(", ").includes(holiday.country)) {
				first.country = `${first.country}, ${holiday.country}`
			} else {
				// the same country again
			}
		}
		if (fresh.length > 0) {
			kept.push(shown)
		} else {
			// said already
		}
	}
	return kept
}
