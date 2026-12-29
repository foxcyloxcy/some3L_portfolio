export default {
 id:'audio',cardId:'6',order:7,title:'Audio Recording Explorer',short:'Audio Recording Explorer',
 summary:'Follow the process of finding and playing a stored call recording.',
 note:'Illustrative recording-discovery workflow. No actual audio, caller information or recordings are loaded.',
 result:'A user can find the recording they need through search and filters, instead of manually browsing audio files.',
 steps:[
  {name:'Search for a recording',role:'person',detail:'A user enters a search or selects a filter to locate a call recording.'},
  {name:'Process the filters',role:'gateway',detail:'The application turns the selected filters into a request for matching records.'},
  {name:'Find matching records',role:'data',detail:'The data service returns recording records that match the search criteria.'},
  {name:'Choose a recording',role:'review',detail:'The user reviews the matching list and picks the recording they want to hear.'},
  {name:'Play the recording',role:'output',detail:'The playback interface opens the selected audio for listening, where the recording is available.'}
 ]
};
