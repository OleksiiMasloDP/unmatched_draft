set -u
shard=$1
job=scripts/lab/job.json
pick() {
  node -e "const j=require('./$job');const r=j.runs[(Number(process.argv[1])-1)%j.runs.length];$1" "$shard"
}
tag=$(pick "console.log(r.tag)")
name=$(pick "console.log(r.name||'arena')")
minutes=$(node -e "console.log(require('./$job').minutes || 300)")
args=$(pick "console.log([...r.args,'--seed='+(require('./$job').seed*100+Number(process.argv[1]))].map(a=>JSON.stringify(a)).join(' '))")
mkdir -p lab-out
eval "timeout -k 5 $((minutes * 60)) npx -y vite-node --config scripts/arena.config.mjs scripts/${name}.mjs -- $args" > "lab-out/${tag}-${shard}.txt" 2>&1 || true
gzip -f lab-out/*.txt
