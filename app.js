
const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const fileCards = document.getElementById('fileCards');
const combineBtn = document.getElementById('combineBtn');
const clearBtn = document.getElementById('clearBtn');
const statusBox = document.getElementById('status');
const addNewline = document.getElementById('addNewline');
const downloadBtn = document.getElementById('downloadBtn');

let files = [null, null];
let combinedBlob = null;

function setStatus(msg, transient=false){
  statusBox.textContent = msg;
  if(transient){
    statusBox.style.opacity = '1';
    clearTimeout(statusBox._t);
    statusBox._t = setTimeout(()=> statusBox.style.opacity='0.7', 3000);
  }
}

function updateCards(){
  const cards = fileCards.querySelectorAll('.file-card');
  cards.forEach((card, idx) => {
    if(files[idx]){
      card.classList.remove('card-empty');
      card.querySelector('.card-label').textContent = files[idx].name ? files[idx].name : `File ${idx+1}`;
      card.querySelector('.card-meta').textContent = `${(files[idx].size/1024|0)} KB`;
    } else {
      card.classList.add('card-empty');
      card.querySelector('.card-label').textContent = idx===0 ? 'File A' : 'File B';
      card.querySelector('.card-meta').textContent = 'No file selected';
    }
  });
}

fileInput.addEventListener('change', (e)=>{
  const picked = Array.from(e.target.files).filter(f=>f.type === 'text/plain' || f.name.endsWith('.txt'));
  for(let i=0;i<picked.length && i<2;i++){
    files[i] = picked[i];
  }
  updateCards();
  setStatus('Files selected', true);
});

// click dropzone to open file picker
dropZone.addEventListener('click', ()=> fileInput.click());

// drag/drop handlers
['dragenter','dragover'].forEach(ev => {
  dropZone.addEventListener(ev, (e)=>{
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('dragover');
  });
});
['dragleave','drop'].forEach(ev => {
  dropZone.addEventListener(ev, (e)=>{
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('dragover');
  });
});

dropZone.addEventListener('drop', (e)=>{
  const dt = e.dataTransfer;
  const dropped = Array.from(dt.files).filter(f=>f.type === 'text/plain' || f.name.endsWith('.txt'));
  if(dropped.length===0){ setStatus('No text files detected', true); return; }
  // fill files array: if both already, replace both; else fill empty slots first
  let idx = 0;
  for(let i=0;i<dropped.length && idx<2;i++){
    while(files[idx] && idx<2) idx++;
    if(idx>=2) break;
    files[idx] = dropped[i];
  }
  // if still empty and more dropped, replace
  for(let i=0;i<dropped.length && files.filter(Boolean).length<2;i++){
    files[files.findIndex(f=>f==null || f==undefined)] = dropped[i];
  }
  updateCards();
  setStatus('Files dropped', true);
});

combineBtn.addEventListener('click', async ()=>{
  if(!files[0] || !files[1]) { setStatus('Select or drop two files first'); return; }
  setStatus('Combining...');
  try{
    // read as streams if available, but fallback to text()
    const textA = await files[0].text();
    const textB = await files[1].text();
    const final = addNewline.checked ? (textA + '\n' + textB) : (textA + textB);
    combinedBlob = new Blob([final], {type:'text/plain'});
    setStatus('Combined successfully — ready to download', true);
  } catch(err){
    console.error(err);
    setStatus('Error combining files');
  }
});

downloadBtn.addEventListener('click', ()=>{
  if(!combinedBlob){ setStatus('Nothing to download', true); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(combinedBlob);
  a.download = 'combined.txt';
  a.click();
  setStatus('Download started', true);
});

clearBtn.addEventListener('click', ()=>{
  files = [null, null];
  combinedBlob = null;
  fileInput.value = '';
  updateCards();
  setStatus('Cleared all files', true);
});

// init
updateCards();
