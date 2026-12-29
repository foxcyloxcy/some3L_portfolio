// Each lab is independently loaded only when selected.
export const labs = [
  { id:'voice', title:'AI Voice Agent', short:'Voice AI', category:'AI · Real-time systems', description:'Follow a call, tool result and recovery path.' },
  { id:'architecture', title:'System Architecture', short:'Architecture', category:'Infrastructure · 3D', description:'Trace a request across connected services.' },
  { id:'document', title:'Document Intelligence', short:'Document AI', category:'OCR · Validation', description:'Inspect extracted fields and resolve uncertainty.' },
  { id:'laundry', title:'LuckyMe Operations', short:'Business app', category:'Product · Data integrity', description:'Record a sale and reconcile consumable stock.' }
];
export const loaders = { voice:()=>import('./VoiceLab.jsx'), architecture:()=>import('./ArchitectureLab.jsx'), document:()=>import('./DocumentLab.jsx'), laundry:()=>import('./LaundryLab.jsx') };
