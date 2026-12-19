// Optional lookup table. Classic scripts work from file:// and in an offline browser.
(function(O){
'use strict';
const rows=`#Christmas Eve
santa|Santa Claus|waving greeting hello welcome profile
reindeerTeam|Reindeer squad|deer team group friends family invite
santaSleigh|Santa’s sleigh|deer reindeer squad team flight travel delivery gifts shipping
chimney|Santa in the chimney|boots rooftop delivery home surprise
santaMail|Letter to Santa|mail inbox email reading wishlist messages
santaSack|Santa’s sack|gifts toys presents shopping bag rewards
#Audio
microphone|Studio mic|voice recording dictation podcast
radio|Radio|broadcast live station tuner
headset|Headphones|listening audio output sound
harp|Harp|meditation ambient sleep music
trumpet|Trumpet|announcement volume sound
accordion|Accordion|playlist instrument folk music
musicBox|Music box|lullaby sleep timer
jukebox|Jukebox|song queue library music
turntable|Record player|music playback position vinyl
cassette|Cassette|episode playback progress audio
bear|Polar bear|meditation playback headphones
festoon|String lights|media playback playlist
#Creative tools
camera|Camera|photo upload capture album
clapper|Clapperboard|video clip edit timeline
projector|Projector|movie watch playback screening
filmstrip|Filmstrip|video gallery frames trim
palette|Palette|color paint theme
scissors|Scissors|split edit crop cut
pencil|Pencil|draft edit draw sketch
typewriter|Typewriter|writing compose text captions
aperture|Shutter|camera photo focus lens
#Messages
stamp|Winter stamp|postage mail sent
letter|Letter|inbox email unread mail
quill|Ink and quill|compose signature writing reply
pillar|Postbox|outbox inbox mail empty
phone|Rotary phone|call contact voice
messages|Chat bubbles|conversation chat reply reactions
balloon|Balloon|share invite send
dove|Dove|holiday greetings send reply
chime|Bell|notifications sound mute alerts
#Shopping
cart|Shopping cart|basket checkout order
basket|Grocery basket|pickup groceries store
bag|Striped bag|purchases shopping order
tag|Sale tag|promotion voucher coupon discount
coinPurse|Coin purse|cash savings rewards balance
wallet|Wallet|payment card billing
boots|Winter boots|fashion clothing footwear store
jumper|Sweater|fashion clothes outfit wardrobe
seal|Wax seal|confirmation payment verified
stocking|Stocking|favorite love save saved item wishlist
#Food
pie|Lattice pie|bakery dessert order
cocoa|Hot chocolate|coffee drink cafe break
roll|Yule log|dessert cake menu
pear|Pear|fruit healthy nutrition
pretzel|Pretzel|snack bakery menu
bonbon|Peppermint|treat reward candy
cupcake|Cupcake|birthday celebration dessert
jam|Jam jar|pantry breakfast groceries
carton|Takeout|order delivery instructions note
chef|Penguin chef|order delivery instructions meal
pudding|Pudding|order pickup ready
gingerbread|Gingerbread house|checklist tasks progress baking
#Travel
locomotive|Steam train|transit station rail
van|Tree delivery|transport shipping pickup route
skis|Skis|snow sport exercise
compass|Compass|map direction location navigation
beacon|Lighthouse|destination explore discovery
case|Suitcase|luggage flight hotel packing
sled|Sled|gift delivery shipping route
map|Folded map|pin place address navigation
gondola|Cable car|lap route progress trip
chalet|Chalet|booking dates nights hotel
key|Room key|favorite hotel stay save saved item
plane|Airplane|flight boarding travel
telescope|Telescope|search explore nearby
windsock|Windsock|wind weather forecast
skate|Ice skate|exercise fitness progress
#Productivity
alarm|Alarm clock|wake schedule reminder
planner|Planner|tasks checklist calendar
lamp|Desk lamp|focus study light reading
glasses|Glasses|read size accessibility
books|Book stack|library ebook saved
pencilPot|Pencil cup|workspace study school
ruler|Ruler|measure size resize design
cup|Trophy|goal achievement win streak
bookmark|Bookmark|reading progress chapter
hourglass|Hourglass|time focus timer countdown
wreathCheck|Wreath|tasks complete done checklist
latch|Latch|code passcode security input
hearth|Fireplace|habit activity streak
#Animals
fox|Fox|profile discovery guide
owl|Owl|study night learning quiz
squirrel|Squirrel|savings stash collection
walrus|Walrus|rest pause winter weather
whale|Whale|breathing mindfulness wellness
raccoon|Raccoon|privacy profile incognito
mouse|Mouse|assistant help onboarding
hound|Dachshund|walk steps pets activity
hare|Snow hare|tasks checklist gifts progress
robin|Robin|favorite room save wishlist
stag|Reindeer|lap run exercise activity
#Holiday details
finial|Tree ornament|decoration theme holiday
topper|Star|favorite rating highlight
taper|Candle|light focus quiet mode
poinsettia|Poinsettia|flower greeting seasonal
guard|Nutcracker|security profile guard
cracker|Christmas cracker|surprise reward celebration
mitten|Mitten|cold forecast temperature
ribbon|Ribbon|gift wrap wishlist present
ornaments|Baubles|selection theme carousel
fir|Christmas tree|tasks completion progress
#Utilities
loupe|Magnifier|search find nearby
filter|Sliders|filter sort adjust settings
cog|Gear|preferences settings tools
receipt|Receipt|billing purchase transaction invoice
battery|Battery|power charging energy
folder|Folder|documents files archive
link|Chain|copy link share attach
cloud|Snow cloud|weather forecast snow
ticket|Ticket|booking event pass admission`;
const samples={cassette:.32,bear:.4,gingerbread:1,hare:.72,robin:1,key:1,stag:.5,gondola:.5,chef:.5,carton:.5,skate:.6,hourglass:.46,turntable:.4,aperture:.58,bookmark:.65,plane:.52,latch:.66,ornaments:.56};
const dark=new Set('bear ornaments festoon dove'.split(' '));
const small=new Set('microphone headset camera messages loupe filter cog receipt battery folder link cloud ticket tag cocoa bonbon key topper mitten ribbon stamp quill chime stocking bookmark latch seal aperture wreathCheck'.split(' '));
const items=[],byKey=new Map();
let category;
for(const row of rows.split('\n')){
 if(row.startsWith('#')){category=row.slice(1);continue}
 const [key,label,uses]=row.split('|');
 const source=['library','extra','prints'].find(id=>(O[id]?.names||O[id]?.keys||[]).includes(key));
 if(!source||byKey.has(key))throw Error('Check Optical scripts or duplicate key '+key);
 const item=Object.freeze({key,label,category,uses,source,interactive:source!=='prints',
   width:small.has(key)?64:key==='santaSleigh'?180:120,sample:samples[key]??1,dark:dark.has(key)});
 items.push(item);byKey.set(key,item);
}
function search(query=''){
 const tokens=query.toLowerCase().trim().split(/\s+/);
 return items.filter(it=>tokens.every(token=>[it.key,it.label,it.category,it.uses,it.source,it.interactive?'interactive':'static'].join(' ').toLowerCase().includes(token)));
}
function draw(key,value){
 const item=byKey.get(key);
 if(!item)throw RangeError('Unknown illustration '+key);
 return O[item.source].draw(key,value??item.sample);
}
O.catalog=Object.freeze({items:Object.freeze(items),search,draw});
})(globalThis.ChristmasOptical);
