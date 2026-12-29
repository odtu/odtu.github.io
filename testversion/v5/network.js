/* The network. Only 0, 45 and 90 degree tracks. A walkway joins two topics that share a paper or a project. */
const LINES={
'electrical-machines':{n:'M1',c:'#e0242c',d:'M110 100H380L470 190V480'},
'power-electronics':{n:'M2',c:'#0a68c9',d:'M1010 80H740L640 180V240L740 340H840'},
'renewable-energy':{n:'M3',c:'#16904a',d:'M540 410H1310'},
'power-quality':{n:'M4',c:'#ffb81c',ink:'#1b1d22',d:'M1060 540V650L1140 730H1290'},
'smart-grids':{n:'M5',c:'#7a3db8',d:'M910 210V480L840 550H740L560 730H450'},
'high-voltage':{n:'M6',c:'#0f9aa8',d:'M120 610V490L200 410H370'}};
const RING={n:'L',c:'#2a2e36',d:'M390 160H1110A90 90 0 0 1 1200 250V560A90 90 0 0 1 1110 650H390A90 90 0 0 1 300 560V250A90 90 0 0 1 390 160Z'};
/* station: [x, y, label dx, dy, anchor, words per line] */
const ST={
'electromagnetic-launchers':[110,100,0,-42,'middle',['Electromagnetic','launchers']],'actuators-and-brakes':[290,100,0,-42,'middle',['Actuators','and brakes']],'pcb-motors':[470,230,-20,6,'end',['PCB motors']],'fault-tolerant-machines':[470,340,-20,-4,'end',['Fault-tolerant','machines']],'flat-windings':[470,480,0,34,'middle',['Flat windings']],
'contactless-power':[1010,80,0,-22,'middle',['Contactless power']],'motor-control':[800,80,0,-22,'middle',['Motor control']],'integrated-motor-drives':[640,230,20,-4,'start',['Integrated','motor drives']],'converters':[840,340,-12,-34,'end',['Power','converters'],1],
'generators':[540,410,20,30,'start',['Wind and hydro','generators']],'solar-power':[840,410,-14,30,'end',['Solar power']],'power-plant-models':[1310,410,0,34,'middle',['Power plant','models']],
'voltage-quality':[1060,540,20,6,'start',['Voltage','quality'],1],'harmonics':[1290,730,0,-42,'middle',['Harmonics and','supraharmonics']],
'grid-monitoring':[910,210,20,6,'start',['Grid monitoring']],'distribution-networks':[910,340,20,-4,'start',['Distribution','networks']],'microgrids':[910,480,20,-4,'start',['Microgrids','and storage']],'demand-and-markets':[840,550,10,34,'middle',['Demand and','markets']],'electric-transport':[450,730,0,34,'middle',['Electric transport']],
'partial-discharge':[370,410,0,34,'middle',['Partial discharge','and insulation']],'cold-plasma':[120,610,0,34,'middle',['Cold plasma']]};
const LOOP={about:[560,160,0,-20,'middle','About'],team:[1090,160,0,-20,'middle','Team'],projects:[1200,290,22,6,'start','Projects'],publications:[1200,520,22,6,'start','Publications'],tools:[930,650,0,34,'middle','Tools'],news:[400,650,0,34,'middle','News'],contact:[300,270,-22,6,'end','Contact']};
const WALK=[['pcb-motors','integrated-motor-drives'],['fault-tolerant-machines','generators'],['flat-windings','generators'],['converters','solar-power'],['converters','distribution-networks'],['solar-power','microgrids'],['solar-power','demand-and-markets']];
/* order of the stops along each line */
const ORDER={'electrical-machines':['electromagnetic-launchers','actuators-and-brakes','pcb-motors','fault-tolerant-machines','flat-windings'],'power-electronics':['contactless-power','motor-control','integrated-motor-drives','converters'],'renewable-energy':['generators','solar-power','power-plant-models'],'power-quality':['voltage-quality','harmonics'],'smart-grids':['grid-monitoring','distribution-networks','microgrids','demand-and-markets','electric-transport'],'high-voltage':['cold-plasma','partial-discharge']};
