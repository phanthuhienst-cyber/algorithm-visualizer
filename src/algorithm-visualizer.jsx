import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ===== Algorithm Visualizer (one-file React) =====
// Grouped menus + full simulations & pseudocode for:
// Sorting: Bubble, Selection, Insertion, Merge, Quick, Heap, Counting, Radix
// Searching: Linear, Binary, BFS, DFS
// Recursion: Factorial, Fibonacci (call tree)
// Graph Algorithms: Dijkstra, Bellman-Ford, Floyd-Warshall, Prim (MST), Kruskal (MST)

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

// ------------------ PSEUDOCODE ------------------
const PSEUDO = {
  bubble: ["for i ← 0..n-2:","  for j ← 0..n-2-i:","    if A[j] > A[j+1]:","      swap(A[j], A[j+1])"],
  selection: ["for i ← 0..n-2:","  min ← i","  for j ← i+1..n-1:","    if A[j] < A[min]: min ← j","  swap(A[i], A[min])"],
  insertion: ["for i ← 1..n-1:","  key ← A[i]","  j ← i-1","  while j ≥ 0 and A[j] > key:","    A[j+1] ← A[j]; j ← j-1","  A[j+1] ← key"],
  merge: ["mergeSort(l,r):","  if l ≥ r: return","  m ← ⌊(l+r)/2⌋","  mergeSort(l,m)","  mergeSort(m+1,r)","  merge(l,m,r)"],
  quick: ["quickSort(l,r):","  if l ≥ r: return","  p ← partition(l,r)","  quickSort(l,p-1)","  quickSort(p+1,r)"],
  heap: ["buildMaxHeap(A)","for end ← n-1..1:","  swap(A[0], A[end])","  siftDown(0, end-1)"],
  counting: ["K ← max(A)","C[0..K] ← 0","for x in A: C[x]++","for i=1..K: C[i]+=C[i-1]","for i=n-1..0: B[--C[A[i]]] ← A[i]","copy B → A"],
  radix: ["exp ← 1","while max(A)/exp ≥ 1:","  countingSortByDigit(A, exp)","  exp ← exp*10"],
  linear: ["for i ← 0..n-1:","  if A[i]==x: return i","return -1"],
  binary: ["l ← 0; r ← n-1","while l ≤ r:","  m ← ⌊(l+r)/2⌋","  if A[m]==x: return m","  else if A[m] < x: l ← m+1","  else: r ← m-1","return -1"],
  factorial: ["fact(n):","  if n ≤ 1: return 1","  return n * fact(n-1)"],
  fibonacci: ["fib(n):","  if n ≤ 1: return n","  return fib(n-1)+fib(n-2)"],
  bfs: ["BFS(s):","  mark s; Q ← {s}","  while Q not empty:","    u ← pop_front(Q)","    for v ∈ Adj[u]:","      if v not marked: mark v; push_back(Q,v)"],
  dfs: ["DFS(u):","  mark u","  for v ∈ Adj[u]:","    if v not marked: DFS(v)"],
  dijkstra: ["for v: dist[v] ← ∞; dist[s] ← 0","while exists unvisited:","  u ← argmin dist among unvisited","  mark u visited","  for (u,v,w) in Adj[u]:","    if dist[v] > dist[u]+w: dist[v] ← dist[u]+w; prev[v] ← u"],
  bellmanford: ["for v: dist[v] ← ∞; dist[s] ← 0","repeat n-1 times:","  for each edge (u,v,w):","    if dist[u]+w < dist[v]: dist[v] ← dist[u]+w","// optional: check negative cycle"],
  floydwarshall: ["for i: for j: D[i][j] ← w(i,j) or ∞; D[i][i]=0","for k=0..n-1:","  for i=0..n-1:","    for j=0..n-1:","      D[i][j] ← min(D[i][j], D[i][k]+D[k][j])"],
  prim: ["for v: key[v] ← ∞; key[s] ← 0","while MST size < n:","  u ← vertex not-in-MST with min key","  add u to MST","  for (u,v,w): if v not in MST and w < key[v]: key[v]=w; parent[v]=u"],
  kruskal: ["sort edges by weight asc","DSU init each vertex","for (u,v,w) in edges:","  if find(u) ≠ find(v): add (u,v) to MST; union(u,v)"],
};

// ------------------ Array helpers (sorting/search) ------------------
const genBubble = (arr)=>{const A=[...arr],steps=[];for(let i=0;i<A.length-1;i++){for(let j=0;j<A.length-1-i;j++){steps.push({array:[...A],highlight:[j,j+1],code:2,note:`So sánh A[${j}] & A[${j+1}]`});if(A[j]>A[j+1]){[A[j],A[j+1]]=[A[j+1],A[j]];steps.push({array:[...A],highlight:[j,j+1],swap:[j,j+1],code:3,note:"Hoán đổi"});}}}steps.push({array:[...A],note:"Hoàn tất"});return steps;};
const genSelection=(arr)=>{const A=[...arr],steps=[];for(let i=0;i<A.length-1;i++){let min=i;steps.push({array:[...A],highlight:[i],code:1,note:`i=${i}, min=${min}`});for(let j=i+1;j<A.length;j++){steps.push({array:[...A],highlight:[min,j],code:3,note:`So sánh A[${j}] với A[min=${min}]`});if(A[j]<A[min]){min=j;steps.push({array:[...A],highlight:[min],code:3,note:`Cập nhật min=${min}`});}}[A[i],A[min]]=[A[min],A[i]];steps.push({array:[...A],highlight:[i,min],swap:[i,min],code:4,note:`Đổi A[${i}] ↔ A[${min}]`});}steps.push({array:[...A],note:"Hoàn tất"});return steps;};
const genInsertion=(arr)=>{const A=[...arr],steps=[];for(let i=1;i<A.length;i++){const key=A[i];let j=i-1;steps.push({array:[...A],highlight:[i],code:1,note:`key=A[${i}]=${key}`});while(j>=0&&A[j]>key){A[j+1]=A[j];steps.push({array:[...A],highlight:[j,j+1],code:4,note:`Dịch A[${j}] sang phải`});j--;}A[j+1]=key;steps.push({array:[...A],highlight:[j+1],code:5,note:`Chèn key vào ${j+1}`});}steps.push({array:[...A],note:"Hoàn tất"});return steps;};
const genQuick=(arr)=>{const A=[...arr],steps=[];const qs=(l,r)=>{steps.push({array:[...A],code:1,note:`quickSort(${l},${r})`});if(l>=r)return;const pivot=A[r];let i=l-1;for(let j=l;j<r;j++){steps.push({array:[...A],highlight:[j,r],code:2,note:`So với pivot=${pivot}`});if(A[j]<=pivot){i++;[A[i],A[j]]=[A[j],A[i]];steps.push({array:[...A],swap:[i,j],highlight:[i,j],note:`Đưa ≤ pivot sang trái`});}}[A[i+1],A[r]]=[A[r],A[i+1]];steps.push({array:[...A],swap:[i+1,r],highlight:[i+1],note:`Pivot → ${i+1}`});const p=i+1;qs(l,p-1);qs(p+1,r);};qs(0,A.length-1);steps.push({array:[...A],note:"Hoàn tất"});return steps;};
const genMerge=(arr)=>{const A=[...arr],steps=[];const merge=(l,m,r)=>{const L=A.slice(l,m+1),R=A.slice(m+1,r+1);let i=0,j=0,k=l;while(i<L.length&&j<R.length){steps.push({array:[...A],highlight:[k],code:5,note:`Chọn min(L[${i}],R[${j}])`});if(L[i]<=R[j])A[k++]=L[i++];else A[k++]=R[j++];steps.push({array:[...A],highlight:[k-1],code:5,note:`Ghi vào A[${k-1}]`});}while(i<L.length){A[k++]=L[i++];steps.push({array:[...A],highlight:[k-1]});}while(j<R.length){A[k++]=R[j++];steps.push({array:[...A],highlight:[k-1]});}};const ms=(l,r)=>{steps.push({array:[...A],code:1,note:`mergeSort(${l},${r})`});if(l>=r)return;const m=Math.floor((l+r)/2);steps.push({array:[...A],code:2,note:`m=${m}`});ms(l,m);ms(m+1,r);merge(l,m,r);};ms(0,A.length-1);steps.push({array:[...A],note:"Hoàn tất"});return steps;};
const genHeap=(arr)=>{const A=[...arr],steps=[];const swap=(i,j)=>{[A[i],A[j]]=[A[j],A[i]];steps.push({array:[...A],swap:[i,j],highlight:[i,j],note:`Đổi ${i}↔${j}`});};const siftDown=(i,end)=>{while(true){let l=i*2+1,r=i*2+2,largest=i;if(l<=end&&A[l]>A[largest])largest=l;if(r<=end&&A[r]>A[largest])largest=r;steps.push({array:[...A],highlight:[i,l,r].filter(x=>x<=end),code:0,note:`SiftDown i=${i}`});if(largest!==i){swap(i,largest);i=largest;}else break;}};for(let i=Math.floor(A.length/2)-1;i>=0;i--)siftDown(i,A.length-1);steps.push({array:[...A],note:"Xây max-heap"});for(let end=A.length-1;end>0;end--){swap(0,end);siftDown(0,end-1);}steps.push({array:[...A],note:"Hoàn tất"});return steps;};
const genCounting=(arr)=>{const A=[...arr];const K=Math.max(0,...A);const C=Array(K+1).fill(0);const B=Array(A.length).fill(0);const steps=[{array:[...A],code:0,note:`K=max(A)=${K}`}];for(const x of A){C[x]++;steps.push({array:[...A],code:2,note:`Đếm ${x}`});}for(let i=1;i<=K;i++){C[i]+=C[i-1];steps.push({array:[...A],code:3,note:`Tích luỹ C[${i}]=${C[i]}`});}for(let i=A.length-1;i>=0;i--){const x=A[i];C[x]--;B[C[x]]=x;steps.push({array:[...B],code:4,note:`Đặt ${x} vào B[${C[x]}]`});}steps.push({array:[...B],code:5,note:"Sao chép B→A"});return steps;};
const genRadix=(arr)=>{let A=[...arr];const steps=[];const getDigit=(x,exp)=>Math.floor(x/exp)%10;const max=Math.max(0,...A);for(let exp=1;Math.floor(max/exp)>0;exp*=10){const C=Array(10).fill(0);const B=Array(A.length).fill(0);steps.push({array:[...A],code:1,note:`Phát exp=${exp}`});for(const x of A)C[getDigit(x,exp)]++;for(let i=1;i<10;i++)C[i]+=C[i-1];for(let i=A.length-1;i>=0;i--){const d=getDigit(A[i],exp);C[d]--;B[C[d]]=A[i];}A=B;steps.push({array:[...A],code:2,note:`Sau chữ số exp=${exp}`});}steps.push({array:[...A],note:"Hoàn tất"});return steps;};
const genLinear=(arr,x)=>{const steps=[];for(let i=0;i<arr.length;i++){steps.push({array:[...arr],highlight:[i],code:1,note:`So sánh A[${i}] với x=${x}`});if(arr[i]===x){steps.push({array:[...arr],highlight:[i],code:2,note:`Tìm thấy tại ${i}`});return steps;}}steps.push({array:[...arr],note:"Không tìm thấy"});return steps;};
const genBinary=(arr,x)=>{const A=[...arr].sort((a,b)=>a-b);const steps=[];let l=0,r=A.length-1;steps.push({array:[...A],code:0,note:`Sắp xếp mảng trước`});while(l<=r){const m=Math.floor((l+r)/2);steps.push({array:[...A],range:[l,m,r],code:1,note:`l=${l}, m=${m}, r=${r}`});if(A[m]===x){steps.push({array:[...A],range:[l,m,r],code:3,note:`Tìm thấy tại ${m}`});return steps;}if(A[m]<x){l=m+1;steps.push({array:[...A],range:[l,m,r],code:4,note:`Dời l→${l}`});}else{r=m-1;steps.push({array:[...A],range:[l,m,r],code:5,note:`Dời r→${r}`});}}steps.push({array:[...A],note:"Không tìm thấy"});return steps;};

// ------------------ Graph helpers & generators ------------------
// Defaults
const DEFAULT_GRAPH = {
  nodes: [
    { id: 0, x: 100, y: 80 },
    { id: 1, x: 250, y: 60 },
    { id: 2, x: 400, y: 80 },
    { id: 3, x: 170, y: 170 },
    { id: 4, x: 330, y: 170 },
  ],
  edges: [ [0,1,4],[1,2,3],[0,3,2],[3,4,4],[1,4,2],[2,4,1] ], // undirected
};

const layoutCircle = (n, W=500, H=220) => {
  const cx = W/2, cy = H/2, R = Math.min(W,H)*0.35;
  return Array.from({length:n}, (_,i)=>{
    const ang = (2*Math.PI*i)/n - Math.PI/2; // start top
    return { id:i, x: Math.round(cx + R*Math.cos(ang)), y: Math.round(cy + R*Math.sin(ang)) };
  });
};

const buildAdj = (graph) => { const adj={}; graph.nodes.forEach(n=>adj[n.id]=[]); graph.edges.forEach(([u,v,w])=>{adj[u].push([v,w]); adj[v].push([u,w]);}); return adj; };

// Graph algorithms now take `graph` as argument
const genBFS=(graph, start=0)=>{const adj=buildAdj(graph);const vis=new Set();const q=[];const steps=[];vis.add(start);q.push(start);steps.push({vis:[...vis],cur:null,note:`Đánh dấu ${start}`,code:1});while(q.length){const u=q.shift();steps.push({vis:[...vis],cur:u,note:`Lấy u=${u} từ hàng đợi`,code:3});for(const [v] of adj[u]){if(!vis.has(v)){vis.add(v);q.push(v);steps.push({vis:[...vis],cur:u,edge:[u,v],note:`Tìm đỉnh mới ${v}`,code:5});}}}steps.push({vis:[...vis],note:"Hoàn tất"});return steps;};
const genDFS=(graph, start=0)=>{const adj=buildAdj(graph);const vis=new Set();const steps=[];const go=(u)=>{vis.add(u);steps.push({vis:[...vis],cur:u,note:`Thăm ${u}`,code:1});for(const [v] of adj[u]){if(!vis.has(v)){steps.push({vis:[...vis],cur:u,edge:[u,v],code:2,note:`Đi sâu ${u}→${v}`});go(v);}}};go(start);steps.push({vis:[...vis],note:"Hoàn tất"});return steps;};
const genDijkstra=(graph, start=0)=>{const n=graph.nodes.length;const adj=buildAdj(graph);const dist=Array(n).fill(Infinity);const vis=new Set();dist[start]=0;const steps=[{cur:null,vis:[],dist:[...dist],note:`Khởi tạo dist, dist[${start}]=0`,code:0}];while(vis.size<n){let u=-1,best=Infinity;for(let i=0;i<n;i++) if(!vis.has(i)&&dist[i]<best){best=dist[i];u=i;} if(u===-1) break; vis.add(u); steps.push({cur:u,vis:[...vis],dist:[...dist],note:`Chọn u=${u} có dist nhỏ nhất`,code:2}); for(const [v,w] of adj[u]){const nd=dist[u]+w;const relax=nd<dist[v]; if(relax){dist[v]=nd;} steps.push({cur:u,vis:[...vis],dist:[...dist],edge:[u,v],weight:w,note: relax?`Thư giãn ${u}→${v} w=${w}, dist[${v}]=${dist[v]}`:`Kiểm tra ${u}→${v} w=${w}`,code:4}); } } steps.push({cur:null,vis:[...vis],dist:[...dist],note:"Hoàn tất",code:5}); return steps; };
const genBellmanFord=(graph, start=0)=>{const n=graph.nodes.length;const dist=Array(n).fill(Infinity);dist[start]=0;const steps=[{dist:[...dist],cur:null,edge:null,iter:0,note:`Khởi tạo dist[${start}]=0`,code:0}];for(let it=1; it<=n-1; it++){let updated=false;for(const [u,v,w] of graph.edges){if(dist[u]+w < dist[v]){dist[v]=dist[u]+w;updated=true;steps.push({dist:[...dist],cur:u,edge:[u,v],weight:w,iter:it,note:`Lần ${it}: thư giãn ${u}→${v} w=${w}`,code:3});}if(dist[v]+w < dist[u]){dist[u]=dist[v]+w;updated=true;steps.push({dist:[...dist],cur:v,edge:[v,u],weight:w,iter:it,note:`Lần ${it}: thư giãn ${v}→${u} w=${w}`,code:3});}}steps.push({dist:[...dist],iter:it,note:`Kết thúc vòng ${it}`,code:1});if(!updated)break;}steps.push({dist:[...dist],note:"Hoàn tất",code:4});return steps;};
const genFloydWarshall=(graph)=>{const n=graph.nodes.length;const D=Array.from({length:n},()=>Array(n).fill(Infinity));for(let i=0;i<n;i++){D[i][i]=0;}for(const [u,v,w] of graph.edges){D[u][v]=Math.min(D[u][v],w);D[v][u]=Math.min(D[v][u],w);}const steps=[{matrix:D.map(r=>r.slice()),k:null,i:null,j:null,note:"Khởi tạo ma trận khoảng cách",code:0}];for(let k=0;k<n;k++){for(let i=0;i<n;i++){for(let j=0;j<n;j++){const nd= (D[i][k]===Infinity||D[k][j]===Infinity)? Infinity: D[i][k]+D[k][j]; if(nd < D[i][j]){D[i][j]=nd; steps.push({matrix:D.map(r=>r.slice()),k,i,j,note:`Cập nhật D[${i}][${j}] qua k=${k}`,code:4});}else{steps.push({matrix:D.map(r=>r.slice()),k,i,j,note:`Giữ D[${i}][${j}] (k=${k})`,code:3});}}}steps.push({matrix:D.map(r=>r.slice()),k,note:`Kết thúc k=${k}`,code:2});}steps.push({matrix:D.map(r=>r.slice()),note:"Hoàn tất",code:5});return steps;};
const genPrim=(graph, start=0)=>{const n=graph.nodes.length;const adj=buildAdj(graph);const inMST=new Set();const key=Array(n).fill(Infinity);const parent=Array(n).fill(null);key[start]=0;const steps=[{inMST:[...inMST],key:[...key],parent:[...parent],note:`Khởi tạo key[${start}]=0`,code:0}];while(inMST.size<n){let u=-1,best=Infinity;for(let i=0;i<n;i++) if(!inMST.has(i)&&key[i]<best){best=key[i];u=i;} if(u===-1)break; inMST.add(u); steps.push({inMST:[...inMST],picked:u,key:[...key],parent:[...parent],note:`Chọn u=${u} vào MST`,code:2}); for(const [v,w] of adj[u]){ if(!inMST.has(v) && w<key[v]){ key[v]=w; parent[v]=u; steps.push({inMST:[...inMST],edge:[u,v],key:[...key],parent:[...parent],note:`Cập nhật key[${v}]=${w}, parent[${v}]=${u}`,code:3}); } } } const mstEdges=[]; for(let v=0;v<n;v++){ if(parent[v]!=null) mstEdges.push([parent[v],v]); } steps.push({inMST:[...inMST],mstEdges,note:"Hoàn tất",code:5}); return steps; };
const genKruskal=(graph)=>{const parent=[];const rank=[];const n=graph.nodes.length;for(let i=0;i<n;i++){parent[i]=i;rank[i]=0;}const find=x=> parent[x]===x? x: (parent[x]=find(parent[x])); const union=(a,b)=>{a=find(a);b=find(b); if(a===b) return false; if(rank[a]<rank[b]) parent[a]=b; else if(rank[a]>rank[b]) parent[b]=a; else {parent[b]=a; rank[a]++;} return true;}; const edges=[...graph.edges].map(([u,v,w],idx)=>({u,v,w,idx})).sort((e1,e2)=>e1.w-e2.w); const steps=[{mstEdges:[],consider:null,sorted:edges.map(e=>[e.u,e.v,e.w]),note:"Sắp xếp cạnh theo trọng số",code:0}]; const mstEdges=[]; for(const e of edges){const merged=union(e.u,e.v); steps.push({consider:[e.u,e.v],weight:e.w,merged,mstEdges:[...mstEdges],note: merged? `Chọn cạnh ${e.u}–${e.v} w=${e.w}`:`Bỏ cạnh ${e.u}–${e.v} (tạo chu trình)`,code: merged?3:2}); if(merged) mstEdges.push([e.u,e.v]);} steps.push({mstEdges:[...mstEdges],note:"Hoàn tất",code:5}); return steps; };

// ------------------ Recursion call tree helpers ------------------
const buildRecTree=(type,n)=>{const node=(label,children=[])=>({id:Math.random().toString(36).slice(2),label,children}); const fact=k=>k<=1?node(`fact(${k})=1`):node(`fact(${k})`,[fact(k-1)]); const fib=k=>k<=1?node(`fib(${k})=${k}`):node(`fib(${k})`,[fib(k-1),fib(k-2)]); return type==='factorial'?fact(n):fib(n)};
const layoutTree=(root)=>{const levels=[];const trav=(n,d)=>{(levels[d] ||= []).push(n); n.depth=d; n.children?.forEach(c=>trav(c,d+1));}; trav(root,0); const width=900,h=100; levels.forEach((nodes,depth)=>{const gap=width/(nodes.length+1); nodes.forEach((n,i)=>{n.x=(i+1)*gap; n.y=40+depth*h;});}); return {root:root,width,height:levels.length*h+50};};

// ------------------ App ------------------
export default function AlgorithmVisualizer(){
  const groups=[
    {name:"Sắp xếp", items:[{id:"bubble",name:"Bubble Sort"},{id:"selection",name:"Selection Sort"},{id:"insertion",name:"Insertion Sort"},{id:"merge",name:"Merge Sort"},{id:"quick",name:"Quick Sort"},{id:"heap",name:"Heap Sort"},{id:"counting",name:"Counting Sort"},{id:"radix",name:"Radix Sort (LSD)"}]},
    {name:"Tìm kiếm", items:[{id:"linear",name:"Tìm kiếm tuyến tính"},{id:"binary",name:"Tìm kiếm nhị phân"},{id:"bfs",name:"Tìm kiếm BFS"},{id:"dfs",name:"Tìm kiếm DFS"}]},
    {name:"Đệ quy", items:[{id:"factorial",name:"Giai thừa (Đệ quy)"},{id:"fibonacci",name:"Fibonacci (Đệ quy)"}]},
    {name:"Thuật toán đồ thị", items:[{id:"dijkstra",name:"Dijkstra's Algorithm (Tìm đường đi ngắn nhất)"},{id:"bellmanford",name:"Bellman-Ford (có trọng số âm)"},{id:"floydwarshall",name:"Floyd–Warshall (mọi cặp đỉnh)"},{id:"prim",name:"Prim (MST)"},{id:"kruskal",name:"Kruskal (MST)"}]},
  ];

  // ----- arrays/search/recursion states -----
  const [algorithm,setAlgorithm]=useState("bubble");
  const [data,setData]=useState(()=>genArray(10));
  const [steps,setSteps]=useState([]);
  const [currentStep,setCurrentStep]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [speed,setSpeed]=useState(700);
  const [target,setTarget]=useState(5);
  const [recN,setRecN]=useState(6);

  // ----- sidebar state: search & which group is open -----
  const [query, setQuery] = useState("");
  const [openGroup, setOpenGroup] = useState(() => (groups.find(g=>g.items.some(i=>i.id===algorithm))?.name || groups[0].name));
  useEffect(()=>{
    const g = groups.find(gr=>gr.items.some(i=>i.id===algorithm));
    if(g) setOpenGroup(g.name);
  },[algorithm]);

  // ----- graph states (NEW: editable graph) -----
  const [graph,setGraph]=useState(DEFAULT_GRAPH);
  const [graphVertexCount,setGraphVertexCount]=useState(DEFAULT_GRAPH.nodes.length);
  const [graphEdgesText,setGraphEdgesText]=useState(DEFAULT_GRAPH.edges.map(e=>e.join(' ')).join('\n'));
  const [graphStart,setGraphStart]=useState(0);
  const [newU,setNewU]=useState(0); const [newV,setNewV]=useState(1); const [newW,setNewW]=useState(1);

  useEffect(()=>{ // keep textarea synced when graph changes externally
    setGraphVertexCount(graph.nodes.length);
    setGraphEdgesText(graph.edges.map(e=>e.join(' ')).join('\n'));
    setGraphStart(s=>clamp(s,0,Math.max(0,graph.nodes.length-1)));
  },[graph]);

  const applyGraphFromText=()=>{
    const n = clamp(parseInt(graphVertexCount||0,10),1,20);
    const nodes = layoutCircle(n);
    const edges=[];
    graphEdgesText.split(/\n+/).forEach(line=>{
      const m = (line||'').trim(); if(!m) return;
      const parts = m.split(/[ ,;\t]+/).map(x=>x.trim()).filter(x=>x.length);
      if(parts.length>=2){
        const u = parseInt(parts[0],10), v = parseInt(parts[1],10);
        const w = parts.length>=3? parseFloat(parts[2]): 1;
        if(Number.isFinite(u)&&Number.isFinite(v)&&u>=0&&v>=0&&u<n&&v<n&&Number.isFinite(w)){
          edges.push([u,v,w]);
        }
      }
    });
    if(edges.length===0){
      // fallback to simple path if none parsed
      for(let i=0;i<n-1;i++) edges.push([i,i+1,1]);
    }
    setGraph({nodes, edges});
  };

  const addEdgeQuick=()=>{
    const u = clamp(parseInt(newU||0,10),0,graphVertexCount-1);
    const v = clamp(parseInt(newV||0,10),0,graphVertexCount-1);
    let w = parseFloat(newW); if(!Number.isFinite(w)) w = 1;
    const line = `${u} ${v} ${w}`;
    setGraphEdgesText(t => (t? t+"\n":"") + line);
  };

  function genArray(n){ return Array.from({length:n},()=>Math.floor(Math.random()*99)+1); }

  useEffect(()=>{
    let s=[];
    if(["bubble","selection","insertion","merge","quick","heap","counting","radix"].includes(algorithm)){
      if(algorithm==="bubble") s=genBubble(data);
      if(algorithm==="selection") s=genSelection(data);
      if(algorithm==="insertion") s=genInsertion(data);
      if(algorithm==="merge") s=genMerge(data);
      if(algorithm==="quick") s=genQuick(data);
      if(algorithm==="heap") s=genHeap(data);
      if(algorithm==="counting") s=genCounting(data);
      if(algorithm==="radix") s=genRadix(data);
    } else if(algorithm==="linear"){
      s=genLinear(data,target);
    } else if(algorithm==="binary"){
      s=genBinary(data,target);
    } else if(algorithm==="bfs"){
      s=genBFS(graph, graphStart);
    } else if(algorithm==="dfs"){
      s=genDFS(graph, graphStart);
    } else if(algorithm==="dijkstra"){
      s=genDijkstra(graph, graphStart);
    } else if(algorithm==="bellmanford"){
      s=genBellmanFord(graph, graphStart);
    } else if(algorithm==="floydwarshall"){
      s=genFloydWarshall(graph);
    } else if(algorithm==="prim"){
      s=genPrim(graph, graphStart);
    } else if(algorithm==="kruskal"){
      s=genKruskal(graph);
    } else {
      s=[{note:"Hiển thị cây lời gọi ở khung trực quan bên trái"}];
    }
    setSteps(s); setCurrentStep(0); setPlaying(false);
  },[algorithm,data,target,graph,graphStart,recN]);

  useEffect(()=>{ if(!playing) return; const t=setTimeout(()=>{ setCurrentStep(i=>{ if(i<steps.length-1) return i+1; setPlaying(false); return i; }); }, clamp(speed,100,2000)); return ()=>clearTimeout(t); },[playing,steps,currentStep,speed]);

  const codeLines = PSEUDO[algorithm] || [];
  const step = steps[currentStep] || {};
  const showArray = useMemo(()=>{ if(["binary","counting","radix","heap"].includes(algorithm)&&step?.array) return step.array; return step.array || data; },[step,data,algorithm]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50 text-slate-700 font-sans p-6">
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-2">
        <div>
          <h1 className="text-3xl font-bold text-slate-500">📘 MÔ PHỎNG THUẬT TOÁN TRONG LẬP TRÌNH</h1>
          <div className="text-sm text-slate-600 mt-1">Giáo viên: Phan Thị Thu Hiền – Trường THPT Tùng Thiện</div>
        </div>
        
      </header>

      {/* MAIN LAYOUT with left sidebar & right content */}
      <div className="max-w-6xl mx-auto grid gap-6" style={{gridTemplateColumns:'280px 1fr'}}>
        {/* Sidebar */}
        <aside className="sticky top-4 h-fit bg-white/80 backdrop-blur rounded-2xl shadow p-3">
          <div className="mb-3">
            <input
              value={query}
              onChange={(e)=>setQuery(e.target.value)}
              className="w-full border rounded-xl px-3 py-2 text-sm"
              placeholder="🔎 Tìm thuật toán..."
            />
          </div>
          {groups.map(g=>{
            const q = (query||"").toLowerCase().trim();
            const items = q? g.items.filter(it=> it.name.toLowerCase().includes(q) || it.id.toLowerCase().includes(q)) : g.items;
            return (
              <details key={g.name} open={openGroup===g.name} className="mb-2">
                <summary
                  onClick={(e)=>{e.preventDefault(); setOpenGroup(openGroup===g.name? null : g.name);}}
                  className="cursor-pointer text-sm font-semibold text-pink-600 px-1 py-1 rounded hover:bg-pink-50"
                >
                  {g.name} {q && <span className="text-xs text-slate-500">({items.length})</span>}
                </summary>
                <ul className="mt-1 divide-y rounded-xl border border-pink-100 overflow-hidden">
                  {items.length===0 && (
                    <li className="px-3 py-2 text-xs text-slate-500">Không có kết quả</li>
                  )}
                  {items.map(algo=> (
                    <li key={algo.id}>
                      <button
                        onClick={()=>{setAlgorithm(algo.id); setOpenGroup(g.name);}}
                        className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between ${algorithm===algo.id ? 'bg-pink-50 text-pink-700 font-semibold' : 'hover:bg-pink-50'}`}
                      >
                        <span>{algo.name}</span>
                        {algorithm===algo.id && <span className="text-[10px] uppercase tracking-wide">đang chọn</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </aside>

        {/* Right content: inputs + visualization */}
        <div className="space-y-6">
          {/* === User input panel === */}
          <div className="bg-white/80 backdrop-blur rounded-2xl shadow p-4">
            <div className="text-base font-semibold text-pink-700">🧩 Nhập tham số từ người dùng</div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
              {/* Array input */}
              <div className="border rounded-xl p-3 bg-white/70">
                <div className="text-sm font-medium mb-1">Mảng A (cách nhau bằng dấu phẩy)</div>
                <input value={(data||[]).join(', ')} onChange={(e)=>{ const nums=e.target.value.split(',').map(v=>v.trim()).filter(v=>v.length).map(v=>parseInt(v,10)).filter(Number.isFinite).slice(0,50).map(n=>clamp(n,-999,999)); if(nums.length) setData(nums); }} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="vd: 5, 1, 9, 3, 7"/>
                <div className="flex items-center gap-2 mt-2">
                  <label className="text-sm flex items-center gap-2 ml-auto"><span>n</span><input type="number" min={1} max={50} value={(data||[]).length} onChange={(e)=>{ const n=clamp(parseInt(e.target.value||0),1,50); setData(Array.from({length:n},()=>Math.floor(Math.random()*99)+1)); }} className="w-20 border rounded px-2 py-1"/></label>
                  <button onClick={()=>setData(Array.from({length:(data||[]).length},()=>Math.floor(Math.random()*99)+1))} className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-sm">Ngẫu nhiên</button>
                </div>
              </div>

              {(algorithm==="linear"||algorithm==="binary") && (
                <div className="border rounded-xl p-3 bg-white/70">
                  <div className="text-sm font-medium mb-1">Giá trị cần tìm (x)</div>
                  <input type="number" value={target} onChange={(e)=>setTarget(parseInt(e.target.value||0))} className="w-full border rounded-lg px-3 py-2 text-sm"/>
                  <div className="text-xs text-slate-500 mt-1">Binary Search sẽ tự sắp xếp mảng A để minh hoạ.</div>
                </div>
              )}

              {/* Graph input */}
              {["bfs","dfs","dijkstra","bellmanford","prim","kruskal","floydwarshall"].includes(algorithm) && (
                <div className="border rounded-xl p-3 bg-white/70 lg:col-span-2">
                  <div className="flex flex-wrap gap-3 items-end">
                    <div className="grow">
                      <div className="text-sm font-medium">Cạnh và trọng số (mỗi dòng: <code>u v w</code>)</div>
                      <textarea value={graphEdgesText} onChange={(e)=>setGraphEdgesText(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2 text-sm h-28 font-mono" placeholder={`0 1 4
1 2 3
0 3 2`}></textarea>
                      <div className="text-xs text-slate-500 mt-1">Đồ thị <b>vô hướng</b>; chỉ số đỉnh từ 0..n-1.</div>
                    </div>
                    <div className="shrink-0 w-full sm:w-56">
                      <div className="text-sm font-medium">Số đỉnh (n)</div>
                      <input type="number" min={1} max={20} value={graphVertexCount} onChange={(e)=>setGraphVertexCount(clamp(parseInt(e.target.value||0),1,20))} className="w-full border rounded-lg px-3 py-2 text-sm"/>
                      <div className="text-sm font-medium mt-3">Đỉnh bắt đầu</div>
                      <input type="number" min={0} max={Math.max(0,graphVertexCount-1)} value={graphStart} onChange={(e)=>setGraphStart(clamp(parseInt(e.target.value||0),0,Math.max(0,graphVertexCount-1)))} className="w-full border rounded-lg px-3 py-2 text-sm"/>
                      <button onClick={applyGraphFromText} className="mt-3 w-full px-3 py-2 rounded-xl bg-pink-300 hover:bg-pink-400 text-sm">Áp dụng đồ thị</button>
                      <button onClick={()=>{ setGraph(DEFAULT_GRAPH); }} className="mt-2 w-full px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-sm">Reset mẫu</button>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2 items-end">
                    <div>
                      <div className="text-sm">Thêm nhanh cạnh</div>
                      <div className="flex gap-2 mt-1">
                        <input type="number" value={newU} onChange={(e)=>setNewU(e.target.value)} className="w-16 border rounded px-2 py-1 text-sm" placeholder="u"/>
                        <input type="number" value={newV} onChange={(e)=>setNewV(e.target.value)} className="w-16 border rounded px-2 py-1 text-sm" placeholder="v"/>
                        <input type="number" value={newW} onChange={(e)=>setNewW(e.target.value)} className="w-20 border rounded px-2 py-1 text-sm" placeholder="w"/>
                        <button onClick={addEdgeQuick} className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-sm">Thêm</button>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">Ví dụ: nhập <code>0 4 2.5</code> rồi bấm Thêm để nối 0–4 với trọng số 2.5; cuối cùng bấm <b>Áp dụng đồ thị</b>.</div>
                  </div>
                </div>
              )}

              <div className="border rounded-xl p-3 bg-white/70">
                <div className="text-sm font-medium mb-1">Tốc độ mô phỏng</div>
                <input type="range" min={100} max={2000} value={speed} onChange={(e)=>setSpeed(parseInt(e.target.value))} className="w-full"/>
                <div className="text-xs text-slate-500 mt-1">{speed} ms mỗi bước</div>
              </div>
            </div>
          </div>

          {/* Viz + pseudocode */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white/80 backdrop-blur rounded-2xl shadow p-4">
              {["bubble","selection","insertion","merge","quick","heap","counting","radix","linear","binary"].includes(algorithm) && (
                <ArrayViz algorithm={algorithm} step={step} data={showArray} />)}
              {["bfs","dfs","dijkstra","bellmanford","prim","kruskal","floydwarshall"].includes(algorithm) && (
                <GraphViz step={step} start={graphStart} algorithm={algorithm} graph={graph} />)}
              {["factorial","fibonacci"].includes(algorithm) && (<RecursionViz type={algorithm} n={recN} />)}

              <div className="mt-4 flex flex-wrap gap-2 items-center">
                <button onClick={()=>setCurrentStep(0)} className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300">Đặt lại</button>
                <button onClick={()=>setCurrentStep(s=>Math.max(0,s-1))} className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300">⬅️ Lùi</button>
                <button onClick={()=>setPlaying(p=>!p)} className="px-3 py-2 rounded-xl bg-pink-300 hover:bg-pink-400">{playing? '⏸️ Tạm dừng':'▶️ Chạy'}</button>
                <button onClick={()=>setCurrentStep(s=>Math.min(steps.length-1,s+1))} className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300">Tiến ➡️</button>
                <div className="ml-auto text-sm opacity-70">Bước {Math.min(currentStep+1, steps.length)} / {steps.length || 1}</div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur rounded-2xl shadow p-4">
              <h3 className="text-lg font-semibold text-pink-600 mb-2">📜 Mã giả</h3>
              <div className="rounded-xl border border-pink-100 bg-pink-50 p-3 text-sm font-mono max-h-64 overflow-auto">
                {codeLines.map((line, idx)=>{
                  const activeBinary = (algorithm==='binary' && ((idx===2 && step?.range) || (idx===3 && step?.note?.includes('Tìm thấy'))));
                  const active = step?.code === idx || activeBinary;
                  return (<div key={idx} className={`px-2 py-1 rounded ${active? 'bg-yellow-100':''}`}>{idx+1}. {line}</div>);
                })}
              </div>
              <div className="mt-3 text-sm"><b>Ghi chú:</b> {step?.note || '—'}</div>
              {algorithm==="binary" && step?.range && (<div className="mt-2 text-xs opacity-70">l={step.range[0]}, m={step.range[1]}, r={step.range[2]}</div>)}
              {["dijkstra","bellmanford"].includes(algorithm) && step?.dist && (<div className="mt-2 text-xs opacity-70">dist: [ {step.dist.map(d=>d===Infinity? '∞': d).join(', ')} ]</div>)}
              {algorithm==="prim" && step?.key && (<div className="mt-2 text-xs opacity-70">key: [ {step.key.map(d=>d===Infinity? '∞': d).join(', ')} ]</div>)}
              {algorithm==="prim" && step?.parent && (<div className="mt-2 text-xs opacity-70">parent: [ {step.parent.map(p=>p===null? '-': p).join(', ')} ]</div>)}
              {algorithm==="floydwarshall" && step?.matrix && (
                <div className="mt-3 text-xs">
                  <div className="font-semibold mb-1">Ma trận D (∞ nếu không nối):</div>
                  <div className="overflow-auto max-h-48">
                    <table className="text-xs border-collapse">
                      <tbody>
                        {step.matrix.map((row,ri)=> (
                          <tr key={ri}>{row.map((v,ci)=> (<td key={ci} className="border px-2 py-1">{v===Infinity?'∞':v}</td>))}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {typeof step.k==="number" && <div className="opacity-70 mt-1">k={step.k}{typeof step.i==="number"?`, i=${step.i}, j=${step.j}`:''}</div>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

<footer className="max-w-6xl mx-auto text-xs text-slate-500 mt-6">© GV Phan Thị Thu Hiền – THPT Tùng Thiện</footer>
    </div>
  );
}


// ===== Animation Variants & Helpers (added) =====
const barVariants = {
  idle:    { scale: 1 },
  compare: { scale: 1.02 },
  swap:    { scale: 1.05 },
  done:    { scale: 1 }
};
// ------------------ Visual components ------------------
function ArrayViz({ algorithm, step, data }){
  const max = Math.max(1, ...(data||[]));
  const range = step?.range || [];
  return (
    <div className="flex justify-center items-end gap-2 h-72 p-4 bg-gradient-to-br from-pink-50 to-blue-50 rounded-xl shadow-inner">
      {(data||[]).map((v,i)=>{
        const isHL = step?.highlight?.includes?.(i);
        const isSwap = step?.swap?.includes?.(i);
        const isL = range[0]===i; const isM = range[1]===i; const isR = range[2]===i;
        const baseH = (v/max)*90 + 10;
        let color = 'bg-pink-300';
        const bg = (()=>{
          if (isSwap) return '#86efac'; // green-300
          if (isHL) return '#fde68a';   // yellow-300
          if (algorithm==='binary') {
            if (isM) return '#fbbf24';  // amber-300
            if (isL || isR) return '#bfdbfe'; // blue-200
          }
          return '#f9a8d4'; // pink-300
        })();
        if (isSwap) color = 'bg-green-300';
        else if (isHL) color = 'bg-yellow-300';
        if (algorithm==='binary') {
          if (isM) color = 'bg-amber-300';
          else if (isL || isR) color = 'bg-blue-200';
        }
        return (
          <motion.div key={i} layout initial={{height:0, backgroundColor:"#ffffff"}} animate={{height:`${baseH}%`, backgroundColor:bg}} transition={{type:"spring", stiffness:500, damping:30}} className={`w-7 sm:w-8 rounded-t-md shadow `} title={`A[${i}]=${v}`}>
            <div className="text-[10px] text-slate-700 text-center mt-[-16px] select-none">{v}</div>
          </motion.div>
        );
      })}
    </div>
  );
}

function GraphViz({ step, start, algorithm, graph }){
  const { nodes, edges } = graph;
  const visited = new Set(step?.vis || step?.inMST || []);
  const cur = step?.cur;
  const edge = step?.edge; // [u,v]
  const mstEdges = step?.mstEdges || [];
  const sNode = nodes[start];
  return (
    <svg viewBox="0 0 500 220" className="w-full h-72 bg-gradient-to-br from-blue-50 to-pink-50 rounded-xl shadow-inner">
      {/* all edges */}
      {edges.map(([u,v,w],i)=> {
        const isMST = mstEdges.some(([a,b])=> (a===u&&b===v)||(a===v&&b===u));
        return (
          <g key={i}>
            <line x1={nodes[u]?.x} y1={nodes[u]?.y} x2={nodes[v]?.x} y2={nodes[v]?.y} stroke={isMST?"#22c55e":"#94a3b8"} strokeWidth={isMST?4:2} opacity={0.9}/>
            <text x={(nodes[u]?.x+nodes[v]?.x)/2} y={(nodes[u]?.y+nodes[v]?.y)/2 - 6} textAnchor="middle" fontSize={10} fill="#475569">{w}</text>
          </g>
        );
      })}
      {/* current relaxing edge */}
      {edge && nodes[edge[0]] && nodes[edge[1]] && (
        <line x1={nodes[edge[0]].x} y1={nodes[edge[0]].y} x2={nodes[edge[1]].x} y2={nodes[edge[1]].y} stroke="#f59e0b" strokeWidth={4} opacity={0.95}/>
      )}
      {/* nodes */}
      {nodes.map(n=> (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r={20} fill={visited.has(n.id)? '#86efac':'white'} stroke={cur===n.id? '#ef4444':'#60a5fa'} strokeWidth={cur===n.id?4:2} />
          <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight={600}>{n.id}</text>
          {/* Labels per algorithm */}
          {["dijkstra","bellmanford"].includes(algorithm) && step?.dist && (
            <text x={n.x} y={n.y+30} textAnchor="middle" fontSize={10} fill="#334155">{step.dist[n.id]===Infinity?'∞':step.dist[n.id]}</text>
          )}
          {algorithm==='prim' && step?.key && (
            <text x={n.x} y={n.y+30} textAnchor="middle" fontSize={10} fill="#334155">{step.key[n.id]===Infinity?'∞':step.key[n.id]}</text>
          )}
        </g>
      ))}
      {sNode && <text x={sNode.x} y={sNode.y-28} textAnchor="middle" fontSize={10} fill="#334155">start</text>}
    </svg>
  );
}

function RecursionViz({ type, n }){
  const tree = useMemo(()=> layoutTree(buildRecTree(type, n)), [type, n]);
  return (
    <svg width={tree.width} height={tree.height} className="max-w-full bg-gradient-to-br from-blue-50 to-pink-50 rounded-xl">
      {renderEdges(tree.root)}
      {renderNodes(tree.root)}
    </svg>
  );
}

function renderEdges(node){const els=[];(function go(n){n.children?.forEach(c=>{els.push(<line key={`${n.id}-${c.id}`} x1={n.x} y1={n.y} x2={c.x} y2={c.y} stroke="#94a3b8" strokeWidth={1.5}/>);go(c);});})(node);return els;}
function renderNodes(node){const els=[];(function go(n){els.push(<g key={n.id} transform={`translate(${n.x},${n.y})`}><circle r={18} fill="#fbcfe8"/><circle r={18} stroke="#60a5fa" fill="white" strokeWidth={1.5}/><text textAnchor="middle" dominantBaseline="middle" fontSize={10}>{n.label}</text></g>);n.children?.forEach(go);})(node);return els;}
