export default {
 id:'document',cardId:'0',order:2,title:'Document Data Extractor',short:'Document Data Extractor',
 summary:'Follow a receipt or invoice as it becomes structured, reviewable information.',
 note:'Illustrative planned document-processing pipeline for a project in development; not a live OCR run.',
 result:'Instead of manually retyping an entire receipt, the user can review structured fields and export the checked information.',
 steps:[
  {name:'Upload a document',role:'document',detail:'A person provides an image or PDF, such as a receipt or invoice.'},
  {name:'Read the text',role:'ai',detail:'Optical character recognition turns the writing on the document into digital text.'},
  {name:'Identify useful details',role:'process',detail:'The system separates details like the merchant, date, line items and total into named fields.'},
  {name:'Review and validate',role:'review',detail:'The extracted amount can be checked against the line items. An uncertain or mismatched value is flagged rather than silently guessed.'},
  {name:'Export structured data',role:'output',detail:'The reviewed information can be prepared for CSV, spreadsheet or JSON export.'}
 ]
};
