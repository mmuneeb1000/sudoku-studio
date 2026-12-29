export type Grid = number[][]
export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert'
export const copyGrid = (g: Grid): Grid => g.map(r => [...r])
const shuffle = <T,>(a: T[]): T[] => { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]} return b }
export function candidates(grid: Grid, row: number, col: number): number[] {
  if(grid[row][col]) return []
  const used = new Set<number>()
  for(let i=0;i<9;i++){used.add(grid[row][i]);used.add(grid[i][col])}
  const br=Math.floor(row/3)*3, bc=Math.floor(col/3)*3
  for(let r=br;r<br+3;r++) for(let c=bc;c<bc+3;c++) used.add(grid[r][c])
  return [1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n))
}
function findEmpty(grid: Grid): [number,number,number[]] | null {
  let best: [number,number,number[]] | null=null
  for(let r=0;r<9;r++) for(let c=0;c<9;c++) if(!grid[r][c]) {const opts=candidates(grid,r,c); if(!best||opts.length<best[2].length) best=[r,c,opts]; if(opts.length===0)return best; if(opts.length===1)return best}
  return best
}
export function countSolutions(input: Grid, limit=2): number {
  const grid=copyGrid(input); let count=0
  const solve=()=>{if(count>=limit)return; const spot=findEmpty(grid); if(!spot){count++;return} const [r,c,opts]=spot; for(const n of opts){grid[r][c]=n;solve();grid[r][c]=0;if(count>=limit)return}}
  solve(); return count
}
export function solveGrid(input: Grid): Grid | null {
  const grid=copyGrid(input)
  const solve=():boolean=>{const spot=findEmpty(grid);if(!spot)return true;const [r,c,opts]=spot;for(const n of opts){grid[r][c]=n;if(solve())return true;grid[r][c]=0}return false}
  return solve()?grid:null
}
export function generateSolved(): Grid {
  const grid=Array.from({length:9},()=>Array(9).fill(0)) as Grid
  const fill=(index:number):boolean=>{if(index===81)return true;const r=Math.floor(index/9),c=index%9;if(grid[r][c])return fill(index+1);for(const n of shuffle([1,2,3,4,5,6,7,8,9])){if(candidates(grid,r,c).includes(n)){grid[r][c]=n;if(fill(index+1))return true;grid[r][c]=0}}return false}
  fill(0);return grid
}
const clueTargets: Record<Difficulty,number>={Easy:40,Medium:34,Hard:29,Expert:25}
export function generatePuzzle(difficulty: Difficulty, seed?: number): {puzzle:Grid;solution:Grid} {
  // Seeded daily games use a deterministic random stream.
  const oldRandom=Math.random
  if(seed!==undefined){let x=seed>>>0;Math.random=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
  try {
    const solution=generateSolved(), puzzle=copyGrid(solution), cells=shuffle(Array.from({length:81},(_,i)=>i))
    let clues=81
    for(const index of cells){if(clues<=clueTargets[difficulty])break;const r=Math.floor(index/9),c=index%9,backup=puzzle[r][c];puzzle[r][c]=0;if(countSolutions(puzzle,2)!==1)puzzle[r][c]=backup;else clues--}
    return {puzzle,solution}
  } finally {Math.random=oldRandom}
}
export function isValidPlacement(grid:Grid,row:number,col:number,value:number):boolean {
  if(!value)return true
  for(let i=0;i<9;i++)if((i!==col&&grid[row][i]===value)||(i!==row&&grid[i][col]===value))return false
  const br=Math.floor(row/3)*3,bc=Math.floor(col/3)*3
  for(let r=br;r<br+3;r++)for(let c=bc;c<bc+3;c++)if((r!==row||c!==col)&&grid[r][c]===value)return false
  return true
}
export function getConflicts(grid:Grid):Set<string>{const out=new Set<string>();for(let r=0;r<9;r++)for(let c=0;c<9;c++){const v=grid[r][c];if(v&&!isValidPlacement(grid,r,c,v))out.add(`${r}-${c}`)}return out}
export function dateSeed(date=new Date()):number {const s=`${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
