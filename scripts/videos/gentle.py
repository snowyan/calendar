# gentle.py: a run that needs more memory than it may have ends, and the screen gets its turn between two pieces of work
import subprocess, sys, time, mlx.core as mx
LIMIT = 11 * 10**9
mx.set_memory_limit(LIMIT)
mx.set_cache_limit(1 << 29)
def swap_used():
	return float(subprocess.run(["sysctl", "-n", "vm.swapusage"], capture_output=True, text=True).stdout.split("used = ")[1].split("M")[0])
SWAP = swap_used()
most = 0
def rest(pause=0.02):
	global most
	most = max(most, mx.get_peak_memory())
	if most > LIMIT:
		sys.exit(f"stopped: {most / 1e9:.1f} GB is more than {LIMIT / 1e9:.0f}")
	time.sleep(pause)
def watch():
	grown = swap_used() - SWAP
	if grown > 1500:
		sys.exit(f"stopped: the Mac swaps, {grown:.0f} MB more")
	return f"swap {grown:+.0f} MB"
