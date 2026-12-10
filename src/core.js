/* =========================================================================
   1. BIOME DATA
   -------------------------------------------------------------------------
   on:true      = in the world when it starts (everything else has an "Add" button)
   Plants:  kind grass|flower|berry|shrub|tree|pine|cactus|pear|fern|kelp|algae|cane
            grow, spread, water (moisture needed), minT/maxT (°C), food, floor (can't be
            grazed below this), start (share of suitable cells), pollen (needs pollinators),
            aquatic, shallow (max distance from shore), nearWater, fall (autumn color), evergreen
   Animals: habitat land|water|air|amph, diet (ids; also 'carrion','dung','detritus'),
            weight kg, height m, speed (cells/tick), sense (cells), meta (energy/tick), thirst,
            bite, maxAge & mature (days), litter, cap (soft population limit), start, aggr (0..1),
            cold (cold-adapted), coat/camo (starting cold tolerance / camouflage, 0..1),
            migrate, pollinator, disperser, engineer:'dam'|'burrow', defoliate (can kill trees),
            roles (tags shown in the species list), model (how it is drawn)
   ========================================================================= */
const BIOMES={
plains:{name:'Plains',temp:14,tempAmp:12,precip:.45,sun:.75,soil:.8,coat:.4,
 seasonPrecip:[1.2,.8,.9,.6],seasonSun:[.9,1,.75,.5],ground:[176,170,110],water:'lake',
 desc:'Temperate grassland: warm summers, cold winters, deep rich soil.',
 micro:{id:'microbes',name:'Fungi & soil bacteria',on:true},
 plants:[
  {id:'grass',name:'Prairie grass',kind:'grass',color:[104,160,62],grow:.035,spread:.03,water:.3,minT:3,maxT:40,food:1,floor:.05,start:.42,on:true},
  {id:'coneflower',name:'Coneflower',kind:'flower',color:[200,90,170],pollen:true,grow:.03,spread:.02,water:.35,minT:6,maxT:38,food:1.3,floor:.05,start:.05,on:true},
  {id:'susan',name:'Black-eyed Susan',kind:'flower',color:[245,185,30],pollen:true,grow:.03,spread:.018,water:0.3,minT:6,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'prclover',name:'Purple prairie clover',kind:'flower',color:[150,80,170],pollen:true,grow:.03,spread:.018,water:0.3,minT:6,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'sunflower',name:'Sunflower',kind:'flower',tall:true,color:[245,200,40],pollen:true,grow:.03,spread:.015,water:.3,minT:8,maxT:40,food:1.5,floor:.05,start:.03},
  {id:'milkweed',name:'Milkweed',kind:'flower',color:[214,150,190],pollen:true,grow:.03,spread:.015,water:.35,minT:6,maxT:38,food:1,floor:.05,start:.03},
  {id:'plum',name:'Wild plum',kind:'berry',color:[64,120,58],fruit:[150,40,90],pollen:true,grow:.014,spread:.006,water:.4,minT:5,maxT:36,food:2,floor:.15,start:.03},
  {id:'oak',name:'Bur oak',kind:'tree',color:[60,110,50],fall:[170,110,40],grow:.006,spread:.0018,water:.35,minT:-5,maxT:40,food:.5,floor:.4,start:.025,on:true},
  {id:'bluestem',name:'Big bluestem',kind:'grass',like:'grass',src:'usda_ange',fact:'the classic grass of the tall-grass prairie, often 2 m tall or more',color:[110,140,96],grow:.034,spread:.025,water:.32,minT:4,maxT:40,food:1,floor:.05,start:.06},
  {id:'leadplant',name:'Leadplant',kind:'shrub',like:'plum',pollen:true,src:'usda_amca6',fact:'a low prairie shrub with purple flower spikes; its roots fix nitrogen',color:[132,148,132],grow:.012,spread:.005,water:.3,minT:4,maxT:38,food:1,floor:.15,start:.03},
  {id:'blazingstar',name:'Prairie blazing star',kind:'flower',tall:true,like:'coneflower',pollen:true,src:'usda_lipy',fact:'tall purple flower spikes that bees and butterflies visit in late summer',color:[170,90,200],grow:.03,spread:.016,water:.35,minT:6,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'cottonwood',name:'Cottonwood',kind:'tree',color:[96,140,60],fall:[230,200,60],nearWater:true,grow:.008,spread:.002,water:.45,minT:-5,maxT:40,food:.6,floor:.4,start:.15}],
 animals:[
  {id:'grasshopper',name:'Grasshopper',model:{t:'hopper',c:'#8fb33a'},diet:['grass','coneflower'],weight:[.001,.003],height:[.03,.06],speed:.28,sense:3,meta:.009,thirst:.003,bite:.02,maxAge:25,mature:3,litter:3,cap:170,start:70,aggr:.1,camo:.5,on:true},
  {id:'bee',name:'Bumblebee',model:{t:'bee'},habitat:'air',diet:['coneflower','susan','prclover','sunflower','milkweed','plum'],pollinator:true,roles:['pollinator'],eff:2.2,weight:[.0002,.0004],height:[.015,.02],speed:.4,sense:7,meta:.0045,bite:.008,maxAge:40,mature:3,litter:3,cap:110,start:40,aggr:.2,on:true},
  {id:'monarch',name:'Monarch butterfly',model:{t:'butterfly',c:'#e8862a'},habitat:'air',diet:['milkweed','coneflower','susan','prclover'],pollinator:true,migrate:true,roles:['pollinator'],note:'Monarch caterpillars can only eat milkweed, but the adults drink nectar from many flowers. In fall, monarchs fly all the way to Mexico.',eff:2.2,weight:[.0005,.0007],height:[.09,.1],speed:.4,sense:7,meta:.0045,bite:.01,maxAge:40,mature:3,litter:3,cap:80,start:30,aggr:.05},
  {id:'worm',name:'Earthworm',model:{t:'worm',c:'#d68a86'},diet:['detritus'],roles:['decomposer'],weight:[.003,.006],height:[.005,.01],speed:.08,sense:3,meta:.004,thirst:.002,bite:.02,maxAge:60,mature:5,litter:2,cap:150,start:50,aggr:0,camo:.6},
  {id:'dungbeetle',name:'Dung beetle',model:{t:'beetle',c:'#3a2f2a',ball:'#6b4a2a'},diet:['dung','detritus'],roles:['decomposer'],weight:[.002,.004],height:[.01,.02],speed:.2,sense:5,meta:.005,thirst:.002,bite:.03,maxAge:40,mature:4,litter:2,cap:80,start:25,aggr:.2},
  {id:'mouse',name:'Field mouse',model:{t:'quad',c:'#8a7560',b:'#e8dccb',len:6,bh:4,leg:2,head:3.5,snout:2,ear:'round',tail:'thin'},diet:['grass','plum','sunflower'],disperser:true,roles:['disperser'],weight:[.015,.03],height:[.05,.08],speed:.38,sense:4,meta:.008,thirst:.004,bite:.02,maxAge:40,mature:4,litter:3,cap:120,start:40,aggr:.15},
  {id:'rabbit',name:'Cottontail rabbit',model:{t:'quad',c:'#a88a6a',b:'#e8dccb',len:8,bh:5.5,leg:3,head:4.5,snout:2,ear:'long',tail:'puff'},diet:['grass','coneflower','susan','prclover','plum'],weight:[1,2],height:[.2,.3],speed:.45,sense:5,meta:.006,bite:.05,maxAge:60,mature:6,litter:2,cap:100,start:35,aggr:.15,on:true},
  {id:'pdog',name:'Prairie dog',model:{t:'upright',c:'#b48a5c',b:'#e2c9a2'},diet:['grass','coneflower'],engineer:'burrow',roles:['engineer','keystone'],note:'Prairie dog burrows turn and enrich the soil, and give many animals a place to hide.',weight:[.7,1.4],height:[.3,.4],speed:.35,sense:6,meta:.0055,bite:.04,maxAge:70,mature:7,litter:2,cap:70,start:20,aggr:.25},
  {id:'deer',name:'White-tailed deer',model:{t:'quad',c:'#a8703f',b:'#efe2cf',len:13,bh:7,leg:13,head:4.5,snout:4,ear:'point',tail:'short',neck:1,antler:true},diet:['grass','plum','oak'],weight:[45,90],height:[.8,1.1],speed:.5,sense:6,meta:.0045,bite:.09,maxAge:120,mature:15,litter:1,cap:35,start:12,aggr:.3},
  {id:'bison',name:'American bison',model:{t:'quad',c:'#5a3e28',d:'#3a2818',len:16,bh:10,leg:8,head:6.5,snout:3,ear:'none',hump:true,horns:true,tail:'thin',mane:'#3f2a1a'},diet:['grass','coneflower'],roles:['keystone'],note:'Bison graze in patches and wallow in the dirt, which keeps the prairie a mix of short grass, tall grass and wildflowers.',weight:[400,900],height:[1.5,1.9],speed:.45,sense:6,meta:.004,bite:.12,maxAge:150,mature:20,litter:1,cap:20,start:8,aggr:.6},
  {id:'snake',name:'Garter snake',model:{t:'snake',c:'#3f6a35',s:'#e7d36a'},diet:['mouse','grasshopper','worm'],climb:'rock',weight:[.1,.3],height:[.45,.7],speed:.3,sense:4,meta:.0035,thirst:.003,maxAge:100,mature:12,litter:2,cap:30,start:8,aggr:.45,camo:.5},
  {id:'meadowlark',name:'Western meadowlark',model:{t:'bird',c:'#a8865a',w:'#7d6240',b:'#f2cf3a',beak:'#555',span:11},habitat:'air',diet:['grasshopper','worm','sunflower'],weight:[.09,.12],height:[.2,.25],speed:.6,sense:6,meta:.006,bite:.02,maxAge:70,mature:8,litter:2,cap:25,start:10,aggr:.3},
  {id:'fox',swims:true,name:'Red fox',model:{t:'quad',c:'#d9692a',b:'#f5efe6',d:'#2b2420',len:9,bh:5,leg:7,head:4.5,snout:4,ear:'point',tail:'bushy',tip:'#fbfbf6'},diet:['rabbit','mouse','pdog','grasshopper','plum','carrion'],weight:[4,7],height:[.35,.5],speed:.55,sense:7,meta:.0045,maxAge:100,mature:15,litter:2,cap:22,start:6,aggr:.5,on:true},
  {id:'hawk',name:'Red-tailed hawk',model:{t:'bird',c:'#7a4a2e',w:'#5a3520',b:'#efe2cf',beak:'#e8c35a',tailC:'#b5552f',span:18},habitat:'air',diet:['mouse','pdog','snake','rabbit'],weight:[1,1.4],height:[.45,.6],speed:.8,sense:9,meta:.0042,maxAge:120,mature:18,litter:1,cap:12,start:4,aggr:.5},
  {id:'vulture',name:'Turkey vulture',model:{t:'bird',c:'#2e2a28',w:'#3d3734',head:'#c0453a',beak:'#eee',span:22},habitat:'air',diet:['carrion'],migrate:true,roles:['scavenger'],weight:[1.5,2.2],height:[.65,.8],speed:.7,sense:10,meta:.0035,bite:.06,maxAge:150,mature:20,litter:2,cap:8,start:4,aggr:.2},
  {id:'wolf',swims:true,name:'Gray wolf',model:{t:'quad',c:'#7d858f',b:'#d8dbde',len:12,bh:6.5,leg:9,head:5,snout:4.5,ear:'point',tail:'bushy'},diet:['deer','bison','bighorn','rabbit','fox','carrion'],roles:['keystone'],note:'Wolves keep deer moving and in check, which lets young trees and shrubs grow back (a "trophic cascade").',weight:[30,55],height:[.6,.85],speed:.6,sense:8,meta:.0035,maxAge:140,mature:20,litter:2,cap:12,start:4,aggr:.7},
  {id:'bighorn',name:'Bighorn sheep',model:{t:'quad',c:'#9a7a5a',b:'#efe6d6',len:12,bh:7.5,leg:10,head:5,snout:3,ear:'point',tail:'short',ram:'#d8c8a0'},diet:['grass','coneflower'],climb:'rock',weight:[60,120],height:[.8,1.05],speed:.45,sense:7,meta:.004,bite:.07,maxAge:130,mature:16,litter:1,cap:20,start:8,aggr:.45,note:'Bighorn sheep are expert climbers. They graze high on mountains and escape predators by bounding up rocks where wolves cannot follow.'},
  {id:'beaver',name:'Beaver',model:{t:'quad',c:'#6b4a2e',len:9,bh:6,leg:2.5,head:4.5,snout:2,ear:'round',tail:'flat'},habitat:'amph',diet:['cottonwood','oak'],defoliate:true,engineer:'dam',roles:['engineer','keystone'],note:'Beavers cut down trees and build dams that flood land into new ponds and wetlands.',weight:[16,30],height:[.3,.4],speed:.35,sense:6,meta:.004,bite:.04,maxAge:150,mature:18,litter:2,cap:10,start:4,aggr:.4}],
 invasives:[
  {id:'hog',name:'Feral hog',model:{t:'quad',c:'#4d3b2e',len:13,bh:8.5,leg:6,head:6,snout:5,snoutC:'#c99a86',ear:'point',tail:'thin',tusk:true},diet:['grass','plum','coneflower','oak','mouse','worm'],weight:[50,110],height:[.6,.9],speed:.5,sense:5,meta:.0045,bite:.1,maxAge:120,mature:8,litter:4,cap:90,start:6,aggr:.85,tough:.25,
   note:'Feral hogs root up soil, eat almost anything (even mice and worms), and breed fast. Nothing here can take down an adult.'}]
},

desert:{name:'Desert',temp:27,tempAmp:9,precip:.12,sun:1,soil:.25,coat:.15,seedBank:true,
 seasonPrecip:[1,.6,.8,1.4],seasonSun:[1,1,.9,.8],ground:[226,200,140],water:'oasis',
 desc:'Hot and dry with poor, sandy soil. Water is the limiting resource, so life crowds around the oases.',
 micro:{id:'microbes',name:'Desert fungi & bacteria',on:true},
 plants:[
  {id:'dgrass',name:'Desert grass',kind:'grass',color:[170,166,88],grow:.03,spread:.025,water:.12,minT:5,maxT:48,food:.9,floor:.05,start:.2,on:true},
  {id:'saguaro',name:'Saguaro cactus',kind:'cactus',color:[62,130,74],pollen:true,grow:.006,spread:.002,water:.04,minT:0,maxT:52,food:.8,floor:.3,start:.04,on:true},
  {id:'pear',name:'Prickly pear',kind:'pear',color:[96,150,80],fruit:[200,60,110],pollen:true,grow:.01,spread:.004,water:.05,minT:0,maxT:50,food:1.1,floor:.25,start:.03},
  {id:'dflower',name:'Desert marigold',kind:'flower',color:[240,200,40],pollen:true,grow:.03,spread:.014,water:.15,minT:8,maxT:45,food:1.3,floor:.05,start:.04,on:true},
  {id:'lupine',name:'Desert lupine',kind:'flower',color:[110,90,200],pollen:true,grow:.03,spread:.018,water:0.15,minT:8,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'brittlebush',name:'Brittlebush',kind:'flower',color:[250,210,50],pollen:true,grow:.03,spread:.018,water:0.1,minT:6,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'creosote',name:'Creosote bush',kind:'shrub',evergreen:true,color:[100,120,60],grow:.006,spread:.003,water:.06,minT:0,maxT:50,food:.25,floor:.3,start:.04},
  {id:'ocotillo',name:'Ocotillo',kind:'cane',like:'creosote',pollen:true,src:'usda_fosp2',fact:'a spiny desert shrub that only grows leaves after rain; its red flowers feed hummingbirds and bees',color:[96,112,64],grow:.008,spread:.003,water:.05,minT:0,maxT:50,food:.4,floor:.3,start:.02},
  {id:'paloverde',name:'Blue palo verde',kind:'tree',evergreen:true,like:'mesquite',pollen:true,src:'usda_pafl6',fact:'a desert tree with green bark that does photosynthesis, so it can drop its leaves in drought',color:[140,180,80],grow:.004,spread:.0015,water:.15,minT:0,maxT:50,food:.6,floor:.4,start:.01},
  {id:'globemallow',name:'Desert globemallow',kind:'flower',like:'dflower',pollen:true,src:'usda_spam2',fact:'an orange-flowered desert wildflower visited by native bees',color:[240,120,60],grow:.03,spread:.015,water:.12,minT:6,maxT:46,food:1.3,floor:.05,start:.03},
  {id:'mesquite',name:'Mesquite tree',kind:'tree',evergreen:true,color:[96,122,58],grow:.004,spread:.0015,water:.18,minT:0,maxT:50,food:.6,floor:.4,start:.015}],
 animals:[
  {id:'beetle',name:'Darkling beetle',model:{t:'beetle',c:'#2a2a2a'},diet:['dgrass','detritus'],roles:['decomposer'],weight:[.001,.002],height:[.01,.03],speed:.25,sense:3,meta:.007,thirst:.0015,bite:.02,maxAge:30,mature:3,litter:3,cap:150,start:60,aggr:.1,on:true},
  {id:'ant',name:'Harvester ant',model:{t:'ant',c:'#9a3a22'},diet:['dgrass','dflower','mesquite'],disperser:true,roles:['disperser'],weight:[.00001,.00002],height:[.005,.008],speed:.2,sense:4,meta:.004,thirst:.001,bite:.015,maxAge:40,mature:3,litter:4,cap:150,start:50,aggr:.5},
  {id:'dbee',name:'Desert bee',model:{t:'bee',c:'#e2b445'},habitat:'air',diet:['dflower','lupine','brittlebush','saguaro','pear'],pollinator:true,roles:['pollinator'],eff:2.2,weight:[.0001,.0003],height:[.01,.015],speed:.4,sense:7,meta:.0045,thirst:.0005,bite:.008,maxAge:40,mature:3,litter:3,cap:100,start:35,aggr:.2,on:true},
  {id:'termite',name:'Termite',model:{t:'ant',c:'#e8dcc0'},diet:['detritus'],roles:['decomposer'],weight:[.00001,.00002],height:[.004,.006],speed:.1,sense:3,meta:.004,thirst:.001,bite:.02,maxAge:50,mature:4,litter:3,cap:140,start:50,aggr:.1},
  {id:'krat',name:'Kangaroo rat',model:{t:'quad',c:'#c49a6c',b:'#f2e6d2',len:5,bh:4,leg:3,head:3.5,snout:2,ear:'round',tail:'tuft'},diet:['dgrass','dflower','mesquite'],disperser:true,roles:['keystone','disperser'],note:'Kangaroo rats bury seeds in stashes all over the desert. The ones they forget sprout into new plants.',weight:[.07,.14],height:[.1,.15],speed:.42,sense:4,meta:.007,thirst:.0008,bite:.02,maxAge:45,mature:5,litter:2,cap:90,start:30,aggr:.15,on:true},
  {id:'jackrabbit',name:'Jackrabbit',model:{t:'quad',c:'#b39672',b:'#eadcc7',len:9,bh:5.5,leg:5,head:4.5,snout:2,ear:'xlong',tail:'puff'},diet:['dgrass','pear','dflower','lupine'],weight:[1.5,3],height:[.3,.4],speed:.55,sense:6,meta:.006,thirst:.003,bite:.05,maxAge:55,mature:6,litter:2,cap:60,start:18,aggr:.15,on:true},
  {id:'tortoise',name:'Desert tortoise',model:{t:'tortoise',c:'#8a7a55',s:'#6a5a35'},diet:['dgrass','dflower','pear'],weight:[4,7],height:[.15,.2],speed:.08,sense:4,meta:.0015,thirst:.0005,bite:.04,maxAge:400,mature:40,litter:2,cap:20,start:8,aggr:.2},
  {id:'lizard',name:'Desert lizard',model:{t:'lizard',c:'#8a9a4e'},diet:['beetle','ant'],climb:'rock',weight:[.03,.08],height:[.15,.25],speed:.35,sense:5,meta:.003,thirst:.0015,maxAge:80,mature:8,litter:3,cap:70,start:25,aggr:.35,camo:.5},
  {id:'rattler',name:'Rattlesnake',model:{t:'snake',c:'#9c7a4a',s:'#5a3f22'},diet:['krat','lizard'],climb:'rock',weight:[.8,2],height:[.8,1.3],speed:.3,sense:4,meta:.003,thirst:.0015,maxAge:120,mature:14,litter:2,cap:20,start:6,aggr:.6,camo:.55},
  {id:'roadrunner',name:'Roadrunner',model:{t:'ground',c:'#6b5a45',b:'#e8dcc6',spots:'#f0e6d6',beak:'#333',crest:true,tailLong:true},diet:['lizard','beetle','rattler'],weight:[.25,.4],height:[.5,.6],speed:.6,sense:6,meta:.005,thirst:.001,maxAge:80,mature:10,litter:2,cap:14,start:5,aggr:.6},
  {id:'wren',name:'Cactus wren',model:{t:'bird',c:'#8a6a4a',w:'#6a4e34',b:'#e9dcc6',beak:'#444',span:9},habitat:'air',diet:['beetle','ant','pear'],disperser:true,roles:['disperser'],weight:[.03,.05],height:[.18,.22],speed:.6,sense:6,meta:.006,bite:.02,maxAge:70,mature:8,litter:2,cap:25,start:10,aggr:.3},
  {id:'dbighorn',name:'Desert bighorn sheep',model:{t:'quad',c:'#b08a62',b:'#f2e8d6',len:12,bh:7,leg:10,head:5,snout:3,ear:'point',tail:'short',ram:'#d8c8a0'},diet:['dgrass','pear','mesquite'],climb:'rock',weight:[50,100],height:[.75,1],speed:.45,sense:7,meta:.0035,thirst:.0015,bite:.06,maxAge:130,mature:16,litter:1,cap:16,start:6,aggr:.45,note:'Desert bighorn climb rocky slopes to graze and to escape from coyotes.'},
  {id:'coyote',swims:true,name:'Coyote',model:{t:'quad',c:'#a08562',b:'#e2d6c2',len:11,bh:6,leg:9,head:5,snout:5,ear:'point',tail:'bushy'},diet:['jackrabbit','krat','lizard','dbighorn','beetle','carrion','pear'],weight:[9,16],height:[.5,.65],speed:.58,sense:8,meta:.004,thirst:.004,maxAge:110,mature:16,litter:2,cap:14,start:4,aggr:.6,on:true},
  {id:'dhawk',name:"Harris's hawk",model:{t:'bird',c:'#4a2e1e',w:'#7a3e22',b:'#4a2e1e',beak:'#e8c35a',tailC:'#f2f2f2',span:17},habitat:'air',diet:['krat','lizard','jackrabbit'],weight:[.7,1.2],height:[.45,.6],speed:.8,sense:9,meta:.004,maxAge:120,mature:18,litter:1,cap:10,start:3,aggr:.5},
  {id:'dvulture',name:'Turkey vulture',model:{t:'bird',c:'#2e2a28',w:'#3d3734',head:'#c0453a',beak:'#eee',span:22},habitat:'air',diet:['carrion'],roles:['scavenger'],weight:[1.5,2.2],height:[.65,.8],speed:.7,sense:10,meta:.0035,bite:.06,maxAge:150,mature:20,litter:2,cap:8,start:4,aggr:.2}],
 invasives:[
  {id:'buffel',plant:true,name:'Buffelgrass',kind:'grass',color:[196,178,96],grow:.045,spread:.045,water:.08,minT:6,maxT:50,food:.25,floor:.05,seedN:25,invasive:true,flammable:2.5,tough:.3,
   note:'Buffelgrass spreads fast, crowds out native plants, and carries fire through a desert that normally can\'t burn. It resprouts from its roots.'}]
},

arctic:{name:'Arctic tundra',temp:-7,tempAmp:14,precip:.3,sun:.45,soil:.2,coat:.6,
 seasonPrecip:[.8,1.2,1,.7],seasonSun:[.9,1.6,.6,.06],nightSun:[0,.5,0,0],ground:[176,170,142],water:'sea',
 desc:'Very cold, a short summer with the midnight sun, a long polar night, and thin soil over permafrost.',
 micro:{id:'microbes',name:'Tundra fungi & bacteria',on:true},
 plants:[
  {id:'lichen',name:'Reindeer lichen',kind:'grass',color:[200,198,160],grow:.008,spread:.006,water:.1,minT:-25,maxT:20,food:.8,floor:.1,start:.25,on:true},
  {id:'sedge',name:'Cotton grass',kind:'grass',color:[120,150,80],grow:.03,spread:.02,water:.3,minT:-4,maxT:25,food:1,floor:.05,start:.15,on:true},
  {id:'poppy',name:'Arctic poppy',kind:'flower',color:[250,215,60],pollen:true,grow:.035,spread:.015,water:.25,minT:-3,maxT:22,food:1.2,floor:.05,start:.04,on:true},
  {id:'alupine',name:'Arctic lupine',kind:'flower',color:[120,110,210],pollen:true,grow:.03,spread:.018,water:0.25,minT:-3,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'avens',name:'Mountain avens',kind:'flower',color:[250,250,235],pollen:true,grow:.03,spread:.018,water:0.2,minT:-4,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'saxifrage',name:'Purple saxifrage',kind:'flower',color:[170,80,190],pollen:true,grow:.035,spread:.012,water:.25,minT:-3,maxT:20,food:1.1,floor:.05,start:.03},
  {id:'crowberry',name:'Crowberry',kind:'berry',color:[70,96,60],fruit:[30,30,40],grow:.012,spread:.005,water:.3,minT:-4,maxT:22,food:2,floor:.15,start:.04},
  {id:'willow',name:'Arctic willow',kind:'shrub',color:[110,140,80],grow:.012,spread:.005,water:.3,minT:-5,maxT:22,food:1,floor:.2,start:.05},
  {id:'dwarfbirch',name:'Dwarf birch',kind:'shrub',like:'willow',src:'usda_bena',fact:'a knee-high Arctic shrub; caribou and ptarmigan eat its leaves and buds',color:[100,130,70],fall:[200,120,50],grow:.011,spread:.005,water:.3,minT:-6,maxT:22,food:.9,floor:.2,start:.03},
  {id:'bearberry',name:'Alpine bearberry',kind:'berry',like:'crowberry',src:'wf_aral2',fact:'a dwarf shrub under 15 cm tall with dark berries, found all around the Arctic',color:[90,110,60],fruit:[30,25,35],grow:.012,spread:.005,water:.25,minT:-5,maxT:22,food:1.8,floor:.15,start:.03},
  {id:'campion',name:'Moss campion',kind:'flower',like:'poppy',pollen:true,src:'usda_siac',fact:'a low cushion of pink flowers, one of the first plants to bloom on the tundra',color:[230,110,170],grow:.03,spread:.012,water:.22,minT:-4,maxT:20,food:1.1,floor:.05,start:.03},
  {id:'phyto',name:'Phytoplankton',kind:'algae',aquatic:true,color:[70,150,110],grow:.04,spread:.06,minT:-6,maxT:20,food:1,floor:.05,start:.5,on:true}],
 animals:[
  {id:'abee',name:'Arctic bumblebee',model:{t:'bee',c:'#e8a83a'},habitat:'air',diet:['poppy','alupine','avens','saxifrage','crowberry'],pollinator:true,cold:true,roles:['pollinator'],eff:2.2,weight:[.0003,.0005],height:[.015,.02],speed:.35,sense:7,meta:.004,bite:.008,maxAge:50,mature:3,litter:3,cap:80,start:30,aggr:.2,on:true},
  {id:'springtail',name:'Springtail',model:{t:'ant',c:'#7a8a9a'},diet:['detritus'],cold:true,roles:['decomposer'],weight:[.00001,.00002],height:[.002,.004],speed:.1,sense:3,meta:.004,thirst:.001,bite:.02,maxAge:40,mature:3,litter:3,cap:140,start:50,aggr:0},
  {id:'zoo',diapause:true,name:'Zooplankton',model:{t:'krill',c:'#a8c8d8'},habitat:'water',diet:['phyto'],cold:true,weight:[.0005,.001],height:[.002,.005],speed:.2,sense:3,meta:.008,bite:.02,maxAge:30,mature:3,litter:4,cap:300,start:150,aggr:.05,on:true},
  {id:'lemming',name:'Lemming',model:{t:'quad',c:'#9b6f45',b:'#d9b98f',len:6,bh:4.5,leg:1.5,head:3.5,snout:1,ear:'none',tail:'short'},diet:['sedge','lichen','crowberry'],cold:true,roles:['keystone'],note:'Lemmings are the main food for owls, foxes and many birds. When lemming numbers crash, so do theirs.',weight:[.03,.11],height:[.07,.12],speed:.35,sense:4,meta:.0075,thirst:.002,bite:.02,maxAge:40,mature:4,litter:3,cap:130,start:50,aggr:.15,on:true},
  {id:'ahare',name:'Arctic hare',model:{t:'quad',c:'#eceae4',b:'#ffffff',len:9,bh:6,leg:4,head:4.5,snout:2,ear:'long',tail:'puff'},diet:['sedge','lichen','poppy','alupine','willow'],cold:true,weight:[3,5],height:[.4,.6],speed:.5,sense:6,meta:.0055,thirst:.002,bite:.05,maxAge:70,mature:8,litter:2,cap:50,start:16,aggr:.15,camo:.5},
  {id:'ptarmigan',name:'Rock ptarmigan',model:{t:'ground',c:'#e8e4da',b:'#ffffff',beak:'#222'},diet:['willow','crowberry','saxifrage'],cold:true,weight:[.4,.6],height:[.3,.35],speed:.4,sense:6,meta:.005,thirst:.002,bite:.03,maxAge:70,mature:8,litter:3,cap:40,start:12,aggr:.15,camo:.6},
  {id:'caribou',name:'Caribou',model:{t:'quad',c:'#7a6248',b:'#e8e0d0',len:14,bh:8,leg:12,head:5,snout:4,neck:1,antler:true,mane:'#e8e0d0'},diet:['lichen','sedge','willow'],cold:true,weight:[80,180],height:[1,1.3],speed:.5,sense:6,meta:.004,thirst:.002,bite:.09,maxAge:130,mature:16,litter:1,cap:30,start:10,aggr:.3},
  {id:'dall',name:'Dall sheep',model:{t:'quad',c:'#f2efe6',b:'#ffffff',d:'#9a958a',len:12,bh:7,leg:10,head:5,snout:3,ear:'point',tail:'short',ram:'#e2d4ae'},diet:['lichen','sedge','willow'],cold:true,climb:'rock',weight:[45,90],height:[.8,1],speed:.45,sense:7,meta:.004,thirst:.002,bite:.06,maxAge:130,mature:16,litter:1,cap:16,start:6,aggr:.4,note:'Dall sheep live on steep, rocky slopes and climb out of reach of wolves.'},
  {id:'cod',name:'Arctic cod',model:{t:'fish',c:'#8a8a6a',b:'#e0ddc8',len:10,h:3.5},habitat:'water',diet:['zoo','phyto'],cold:true,weight:[.05,.2],height:[.15,.25],speed:.4,sense:6,meta:.005,bite:.03,maxAge:60,mature:5,litter:4,cap:140,start:50,aggr:.1,on:true},
  {id:'seal',name:'Ringed seal',model:{t:'seal',c:'#6f7680',b:'#a9aeb4'},habitat:'water',diet:['cod'],cold:true,weight:[50,70],height:[1.1,1.5],speed:.5,sense:7,meta:.0035,maxAge:150,mature:18,litter:1,cap:20,start:7,aggr:.4},
  {id:'tern',name:'Arctic tern',model:{t:'bird',c:'#f5f5f5',w:'#c9d1d8',head:'#111',beak:'#d43a2a',span:16},habitat:'air',diet:['cod','zoo'],migrate:true,cold:true,note:'Arctic terns fly from the Arctic to the Antarctic and back every year, the longest migration of any animal.',weight:[.09,.13],height:[.33,.39],speed:.75,sense:8,meta:.005,maxAge:100,mature:12,litter:2,cap:25,start:10,aggr:.3},
  {id:'afox',name:'Arctic fox',model:{t:'quad',c:'#eceff1',b:'#ffffff',d:'#8a9097',len:8,bh:5,leg:5,head:4.5,snout:3,ear:'round',tail:'bushy'},diet:['lemming','ahare','ptarmigan','carrion','crowberry'],cold:true,weight:[3,4.5],height:[.25,.3],speed:.55,sense:7,meta:.0045,thirst:.002,maxAge:100,mature:14,litter:3,cap:20,start:6,aggr:.5,camo:.5,on:true},
  {id:'owl',name:'Snowy owl',model:{t:'bird',c:'#f2f2ea',w:'#dedbd0',spots:'#555',beak:'#333',span:17,round:true},habitat:'air',diet:['lemming','ahare','ptarmigan'],cold:true,weight:[1.6,2.9],height:[.5,.7],speed:.75,sense:9,meta:.004,maxAge:130,mature:18,litter:2,cap:10,start:3,aggr:.5},
  {id:'raven',name:'Common raven',model:{t:'bird',c:'#1f1f24',w:'#2a2a30',beak:'#111',span:16},habitat:'air',diet:['carrion','lemming'],cold:true,roles:['scavenger'],weight:[.7,1.6],height:[.55,.7],speed:.7,sense:9,meta:.004,bite:.05,maxAge:150,mature:15,litter:2,cap:10,start:4,aggr:.4},
  {id:'awolf',name:'Arctic wolf',model:{t:'quad',c:'#e3e6e8',b:'#ffffff',d:'#7d8790',len:12,bh:6.5,leg:9,head:5,snout:4.5,ear:'point',tail:'bushy'},diet:['caribou','dall','ahare','afox'],cold:true,weight:[35,55],height:[.65,.8],speed:.6,sense:8,meta:.0035,thirst:.002,maxAge:140,mature:20,litter:2,cap:10,start:4,aggr:.7},
  {id:'pbear',name:'Polar bear',model:{t:'quad',c:'#f1ece0',d:'#9a958a',len:16,bh:10,leg:7,head:6,snout:4.5,ear:'round',tail:'short'},habitat:'amph',diet:['seal'],cold:true,weight:[300,600],height:[1.2,1.6],speed:.55,sense:9,meta:.0025,maxAge:200,mature:30,litter:1,cap:5,start:3,aggr:.8}],
 invasives:[
  {id:'rfox',name:'Red fox',model:{t:'quad',c:'#d9692a',b:'#f5efe6',d:'#2b2420',len:9,bh:5,leg:7,head:4.5,snout:4,ear:'point',tail:'bushy',tip:'#fbfbf6'},diet:['lemming','ahare','afox','ptarmigan'],cold:true,weight:[5,8],height:[.35,.5],speed:.58,sense:7,meta:.0045,thirst:.002,maxAge:100,mature:12,litter:3,cap:40,start:6,aggr:.85,tough:.3,
   note:'Red foxes are moving north as the climate warms. They are bigger than arctic foxes, hunt the same prey, and even kill arctic foxes.'}]
},

ocean:{name:'Ocean coast',temp:15,tempAmp:5,precip:.5,sun:.75,soil:.6,coat:.4,
 seasonPrecip:[1,.7,1,1.3],seasonSun:[.9,1,.75,.55],ground:[233,214,160],water:'ocean',
 desc:'A cool coastal ocean with an island. Sunlight and nutrients in the water feed plankton and kelp forests. ("Soil" here means nutrients in the water.)',
 micro:{id:'microbes',name:'Marine bacteria & fungi',on:true},
 plants:[
  {id:'ophyto',name:'Phytoplankton',kind:'algae',aquatic:true,color:[64,150,120],grow:.045,spread:.06,minT:2,maxT:30,food:1,floor:.05,start:.45,on:true},
  {id:'kelp',name:'Giant kelp',kind:'kelp',aquatic:true,shallow:6,color:[130,112,40],grow:.02,spread:.008,minT:5,maxT:24,food:.7,floor:.25,start:.35,on:true},
  {id:'seagrass',name:'Eelgrass',kind:'grass',aquatic:true,shallow:2,color:[80,140,70],grow:.03,spread:.02,minT:3,maxT:28,food:1,floor:.05,start:.4},
  {id:'sealettuce',name:'Sea lettuce',kind:'algae',aquatic:true,shallow:3,color:[110,190,90],grow:.04,spread:.03,minT:3,maxT:28,food:1.1,floor:.05,start:.2},
  {id:'surfgrass',name:'Surfgrass',kind:'grass',aquatic:true,shallow:2,like:'seagrass',src:'nps_surfgrass',fact:'a flowering seagrass that grips rocks in the surf (eelgrass grows on soft bottoms instead)',color:[70,150,70],grow:.028,spread:.015,minT:3,maxT:26,food:1,floor:.05,start:.1},
  {id:'rockweed',name:'Rockweed',kind:'algae',aquatic:true,shallow:2,like:'sealettuce',src:'ups_rockweed',fact:'a brown seaweed of the intertidal; chemicals called phenols make it hard for many grazers to digest, so it is poor food here',color:[150,120,50],grow:.03,spread:.02,minT:0,maxT:24,food:.35,floor:.05,start:.1},
  {id:'beachberry',name:'Beach strawberry',kind:'berry',like:'beachrose',pollen:true,src:'usda_frch',fact:'a wild strawberry that grows on Pacific dunes and bluffs',color:[60,120,60],fruit:[220,40,50],grow:.013,spread:.006,water:.25,minT:3,maxT:34,food:2,floor:.15,start:.03},
  {id:'dunegrass',name:'Dune grass',kind:'grass',color:[150,160,80],grow:.02,spread:.015,water:.25,minT:3,maxT:38,food:.8,floor:.05,start:.35,on:true},
  {id:'sgoldenrod',name:'Seaside goldenrod',kind:'flower',color:[240,200,40],pollen:true,grow:.03,spread:.018,water:0.2,minT:4,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'beachpea',name:'Beach pea',kind:'flower',color:[190,100,190],pollen:true,grow:.03,spread:.018,water:0.2,minT:4,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'beachrose',name:'Beach rose',kind:'berry',color:[70,120,60],fruit:[220,60,50],pollen:true,grow:.012,spread:.005,water:.25,minT:3,maxT:36,food:1.8,floor:.15,start:.05}],
 animals:[
  {id:'obee',name:'Bumblebee',model:{t:'bee'},habitat:'air',diet:['sgoldenrod','beachpea','beachrose'],pollinator:true,roles:['pollinator'],eff:2.2,weight:[.0002,.0004],height:[.015,.02],speed:.4,sense:7,meta:.0045,bite:.008,maxAge:40,mature:3,litter:3,cap:60,start:25,aggr:.2},
  {id:'krill',name:'Krill',model:{t:'krill',c:'#e8836b'},habitat:'water',diet:['ophyto'],weight:[.001,.002],height:[.01,.02],speed:.25,sense:3,meta:.008,bite:.02,maxAge:30,mature:3,litter:4,cap:300,start:150,aggr:.05,on:true},
  {id:'urchin',name:'Purple sea urchin',model:{t:'urchin',c:'#6b3a8a'},habitat:'water',diet:['kelp','sealettuce','seagrass'],weight:[.08,.2],height:[.05,.08],speed:.08,sense:3,meta:.003,bite:.04,maxAge:120,mature:8,litter:4,cap:130,start:30,aggr:.2,note:'Urchins graze kelp. Without otters or sea stars to eat them, they can turn a kelp forest into a bare "urchin barren".'},
  {id:'crab',name:'Dungeness crab',model:{t:'crab',c:'#c4452f'},habitat:'water',diet:['carrion','detritus','sealettuce'],roles:['scavenger','decomposer'],weight:[.5,1],height:[.06,.1],speed:.18,sense:5,meta:.004,bite:.04,maxAge:100,mature:8,litter:3,cap:60,start:20,aggr:.45},
  {id:'seastar',name:'Sunflower sea star',model:{t:'star',c:'#e07a3a'},habitat:'water',diet:['urchin','crab'],roles:['keystone'],note:'Sea stars eat urchins. When a disease wiped out sunflower sea stars on the Pacific coast, urchins exploded and kelp forests vanished.',weight:[1,3],height:[.05,.1],speed:.12,sense:5,meta:.0025,maxAge:150,mature:12,litter:3,cap:20,start:6,aggr:.5},
  {id:'sardine',name:'Sardine',model:{t:'fish',c:'#7f9fb8',b:'#e8eef3',len:9,h:3},habitat:'water',diet:['krill','ophyto'],weight:[.05,.1],height:[.15,.2],speed:.45,sense:6,meta:.005,maxAge:50,mature:5,litter:4,cap:140,start:50,aggr:.1,on:true},
  {id:'otter',name:'Sea otter',model:{t:'quad',c:'#6b4b33',b:'#c7a37f',len:10,bh:4.5,leg:2,head:4,snout:2,ear:'round',tail:'thick'},habitat:'amph',diet:['urchin','crab'],roles:['keystone'],note:'Sea otters eat sea urchins. Fewer urchins means kelp forests can grow, which shelter hundreds of other species.',weight:[14,40],height:[1,1.4],speed:.4,sense:6,meta:.005,maxAge:120,mature:14,litter:1,cap:16,start:6,aggr:.4},
  {id:'hseal',name:'Harbor seal',model:{t:'seal',c:'#7a7c80',b:'#b9b6ae'},habitat:'water',diet:['sardine'],weight:[60,130],height:[1.5,1.9],speed:.5,sense:7,meta:.0035,maxAge:150,mature:18,litter:1,cap:14,start:5,aggr:.4},
  {id:'dolphin',name:'Bottlenose dolphin',model:{t:'dolphin',c:'#7a8ea0',b:'#d8e0e6'},habitat:'water',diet:['sardine'],weight:[150,300],height:[2,3.5],speed:.65,sense:9,meta:.0035,maxAge:160,mature:20,litter:1,cap:10,start:4,aggr:.5},
  {id:'gull',name:'Western gull',model:{t:'bird',c:'#f5f5f5',w:'#9aa3ab',beak:'#e8c35a',span:15},habitat:'air',diet:['sardine','krill','carrion','crab'],roles:['scavenger'],weight:[.8,1.4],height:[.55,.68],speed:.75,sense:8,meta:.0045,maxAge:100,mature:14,litter:2,cap:16,start:6,aggr:.35,on:true},
  {id:'pelican',name:'Brown pelican',model:{t:'bird',c:'#8a7a68',w:'#5a4e44',head:'#f0ead8',beak:'#d9a441',beakLen:9,span:22},habitat:'air',diet:['sardine'],weight:[2,5],height:[1,1.3],speed:.7,sense:9,meta:.004,maxAge:150,mature:18,litter:2,cap:10,start:4,aggr:.4},
  {id:'puffin',name:'Tufted puffin',model:{t:'bird',c:'#202024',w:'#2a2a30',head:'#f2f2f2',beak:'#e86a2a',span:11},habitat:'air',diet:['sardine','krill'],weight:[.6,.9],height:[.35,.4],speed:.7,sense:7,meta:.005,maxAge:120,mature:12,litter:1,cap:16,start:6,aggr:.3},
  {id:'shark',name:'Great white shark',model:{t:'shark',c:'#5b6b78',b:'#e8ecee'},habitat:'water',diet:['hseal','dolphin'],weight:[700,1100],height:[4,5.5],speed:.6,sense:9,meta:.0025,maxAge:220,mature:35,litter:1,cap:4,start:2,aggr:.85}],
 invasives:[
  {id:'lionfish',name:'Lionfish',model:{t:'fish',c:'#efb08a',b:'#f6dcc8',stripe:'#8a2a1a',len:10,h:5,spines:true},habitat:'water',diet:['sardine','krill','crab'],weight:[.5,1],height:[.3,.4],speed:.4,sense:5,meta:.0045,maxAge:120,mature:6,litter:4,cap:120,start:8,aggr:.75,tough:.25,
   note:'Lionfish have venomous spines, almost no predators outside their home range, and eat huge numbers of small fish and crabs.'}]
},

nobles:{name:'Deciduous forest',temp:10,tempAmp:13,precip:.55,sun:.65,soil:.7,coat:.45,
 seasonPrecip:[1.1,.9,1,1],seasonSun:[.85,1,.7,.45],ground:[150,166,100],water:'river',
 desc:'New England woods and fields along the Charles River: oaks, maples and white pines, lawns, and four real seasons.',
 micro:{id:'microbes',name:'Fungi & soil bacteria',on:true},
 plants:[
  {id:'lawn',name:'Lawn & meadow grass',kind:'grass',color:[96,158,70],grow:.035,spread:.03,water:.3,minT:3,maxT:36,food:1,floor:.05,start:.35,on:true},
  {id:'clover',name:'White clover',kind:'flower',color:[245,245,240],pollen:true,grow:.03,spread:.02,water:.35,minT:4,maxT:34,food:1.2,floor:.05,start:.05,on:true},
  {id:'aster',name:'New England aster',kind:'flower',color:[150,90,200],pollen:true,grow:.03,spread:.018,water:0.3,minT:6,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'beebalm',name:'Wild bergamot (bee balm)',kind:'flower',color:[200,130,200],pollen:true,grow:.03,spread:.018,water:0.3,minT:6,maxT:38,food:1.3,floor:.05,start:.03},
  {id:'goldenrod',name:'Goldenrod',kind:'flower',color:[232,190,40],pollen:true,grow:.03,spread:.022,water:.35,minT:6,maxT:35,food:1.3,floor:.05,start:.06},
  {id:'milkweed',name:'Common milkweed',kind:'flower',color:[214,150,190],pollen:true,grow:.03,spread:.018,water:.35,minT:6,maxT:35,food:1,floor:.05,start:.04},
  {id:'fern',name:'Ferns',kind:'fern',color:[70,130,60],grow:.02,spread:.01,water:.5,minT:4,maxT:32,food:.4,floor:.1,start:.04},
  {id:'blueberry',name:'Highbush blueberry',kind:'berry',color:[60,110,70],fruit:[60,80,170],pollen:true,grow:.013,spread:.005,water:.45,minT:4,maxT:34,food:2,floor:.15,start:.03},
  {id:'redoak',name:'Red oak',kind:'tree',color:[52,100,46],fall:[175,70,40],grow:.008,spread:.002,water:.35,minT:-8,maxT:38,food:.6,floor:.4,start:.07,on:true},
  {id:'maple',name:'Sugar maple',kind:'tree',color:[70,125,55],fall:[225,70,35],grow:.008,spread:.002,water:.4,minT:-8,maxT:36,food:.6,floor:.4,start:.04},
  {id:'pine',name:'Eastern white pine',kind:'pine',evergreen:true,color:[30,80,60],grow:.008,spread:.0015,water:.3,minT:-15,maxT:36,food:.4,floor:.4,start:.03},
  {id:'hemlock',name:'Eastern hemlock',kind:'pine',evergreen:true,like:'pine',src:'usda_tsca',fact:'a shade-loving evergreen of cool, damp New England slopes and ravines',color:[38,88,70],grow:.007,spread:.0014,water:.45,minT:-15,maxT:34,food:.4,floor:.4,start:.02},
  {id:'laurel',name:'Mountain laurel',kind:'shrub',evergreen:true,pollen:true,src:'usda_kala',fact:'an evergreen shrub with pink-white flowers; its leaves are poisonous, so almost nothing eats it',color:[56,96,66],grow:.01,spread:.004,water:.35,minT:-10,maxT:34,food:.15,floor:.2,start:.03},
  {id:'jewelweed',name:'Jewelweed',kind:'flower',nearWater:true,like:'aster',pollen:true,src:'usda_imca',fact:'orange flowers along streams and wet woods, visited by bees and hummingbirds',color:[240,140,40],grow:.035,spread:.02,water:.5,minT:6,maxT:34,food:1.2,floor:.05,start:.03},
  {id:'algae',name:'River algae',kind:'algae',aquatic:true,color:[70,140,90],grow:.05,spread:.05,minT:0,maxT:32,food:1,floor:.05,start:.5,on:true}],
 animals:[
  {id:'mayfly',name:'Mayfly nymph',model:{t:'mayfly',c:'#c9b07a'},habitat:'water',diet:['algae'],weight:[.001,.002],height:[.01,.02],speed:.22,sense:3,meta:.008,bite:.02,maxAge:25,mature:3,litter:4,cap:220,start:100,aggr:.05,on:true},
  {id:'worm',name:'Earthworm',model:{t:'worm',c:'#d68a86'},diet:['detritus'],roles:['decomposer'],weight:[.003,.006],height:[.005,.01],speed:.08,sense:3,meta:.004,thirst:.002,bite:.02,maxAge:60,mature:5,litter:2,cap:150,start:50,aggr:0,camo:.6},
  {id:'bee',name:'Bumblebee',model:{t:'bee'},habitat:'air',diet:['clover','aster','beebalm','goldenrod','milkweed','blueberry'],pollinator:true,roles:['pollinator'],eff:2.2,weight:[.0002,.0004],height:[.015,.02],speed:.4,sense:7,meta:.0045,bite:.008,maxAge:40,mature:3,litter:3,cap:110,start:40,aggr:.2,on:true},
  {id:'monarch',name:'Monarch butterfly',model:{t:'butterfly',c:'#e8862a'},habitat:'air',diet:['milkweed','goldenrod','aster','beebalm'],pollinator:true,migrate:true,roles:['pollinator'],note:'Monarch caterpillars can only eat milkweed, but the adults drink nectar from many flowers. In fall, monarchs fly all the way to Mexico.',eff:2.2,weight:[.0005,.0007],height:[.09,.1],speed:.4,sense:7,meta:.0045,bite:.01,maxAge:40,mature:3,litter:3,cap:80,start:30,aggr:.05},
  {id:'caterpillar',name:'Oak caterpillar',model:{t:'cat',c:'#7aa34a'},diet:['redoak','maple'],eff:2,weight:[.001,.002],height:[.02,.04],speed:.12,sense:3,meta:.005,thirst:.002,bite:.015,maxAge:25,mature:3,litter:3,cap:180,start:70,aggr:.05,camo:.6},
  {id:'bluegill',name:'Bluegill',model:{t:'fish',c:'#4f7fa0',b:'#f0b34a',len:8,h:5},habitat:'water',diet:['mayfly','algae'],weight:[.1,.3],height:[.15,.25],speed:.4,sense:6,meta:.004,maxAge:60,mature:6,litter:3,cap:80,start:22,aggr:.2,on:true},
  {id:'bass',name:'Largemouth bass',model:{t:'fish',c:'#5c7a3a',b:'#d8dcb0',stripe:'#2f3f20',len:13,h:5},habitat:'water',diet:['bluegill'],weight:[1,4],height:[.3,.55],speed:.5,sense:6,meta:.0035,maxAge:110,mature:12,litter:2,cap:12,start:5,aggr:.6},
  {id:'heron',name:'Great blue heron',model:{t:'bird',c:'#7d93ad',w:'#5d7390',beak:'#e8c35a',beakLen:7,neckLong:true,span:20},habitat:'air',diet:['bluegill'],weight:[2,3],height:[1,1.35],speed:.7,sense:8,meta:.004,maxAge:130,mature:18,litter:2,cap:8,start:3,aggr:.5},
  {id:'squirrel',name:'Eastern gray squirrel',model:{t:'quad',c:'#8d8d8d',b:'#e2e2e2',len:6.5,bh:4.5,leg:3,head:4,snout:2,ear:'point',tail:'curl'},diet:['redoak','pine','blueberry','clover'],climb:'tree',disperser:true,roles:['disperser'],note:'Squirrels bury acorns and forget many of them, which is how lots of oaks get planted.',weight:[.4,.6],height:[.23,.3],speed:.45,sense:6,meta:.005,bite:.03,maxAge:70,mature:7,litter:2,cap:70,start:25,aggr:.25},
  {id:'raccoon',name:'Raccoon',model:{t:'quad',c:'#7d7a75',b:'#c9c6c0',len:9,bh:6,leg:4.5,head:5,snout:3,ear:'round',tail:'bushy',mask:'#222',rings:'#333'},diet:['blueberry','worm','caterpillar','carrion','mayfly'],climb:'tree',fishes:true,roles:['scavenger'],note:'Raccoons eat almost anything and climb trees to escape coyotes and to sleep.',weight:[5,9],height:[.25,.35],speed:.45,sense:6,meta:.0045,bite:.04,maxAge:100,mature:12,litter:3,cap:16,start:6,aggr:.45},
  {id:'cottontail',name:'Eastern cottontail',model:{t:'quad',c:'#a88a6a',b:'#e8dccb',len:8,bh:5.5,leg:3,head:4.5,snout:2,ear:'long',tail:'puff'},diet:['lawn','clover','aster','goldenrod','blueberry'],weight:[.9,1.6],height:[.2,.3],speed:.45,sense:5,meta:.006,bite:.05,maxAge:60,mature:6,litter:2,cap:80,start:25,aggr:.15,on:true},
  {id:'wtdeer',name:'White-tailed deer',model:{t:'quad',c:'#a8703f',b:'#efe2cf',len:13,bh:7,leg:13,head:4.5,snout:4,ear:'point',tail:'short',neck:1,antler:true},diet:['lawn','blueberry','redoak','maple'],weight:[45,90],height:[.8,1.05],speed:.5,sense:6,meta:.0045,bite:.09,maxAge:120,mature:15,litter:1,cap:25,start:8,aggr:.3},
  {id:'beaver',name:'Beaver',model:{t:'quad',c:'#6b4a2e',len:9,bh:6,leg:2.5,head:4.5,snout:2,ear:'round',tail:'flat'},habitat:'amph',diet:['maple','redoak'],defoliate:true,engineer:'dam',roles:['engineer','keystone'],note:'Beavers cut down trees and build dams that flood land into new ponds and wetlands. Beavers really do live along the Charles.',weight:[16,30],height:[.3,.4],speed:.35,sense:6,meta:.004,bite:.04,maxAge:150,mature:18,litter:2,cap:8,start:4,aggr:.4},
  {id:'robin',name:'American robin',model:{t:'bird',c:'#5b5550',w:'#4a4540',b:'#d9622b',beak:'#e8c35a',span:10},habitat:'air',diet:['worm','caterpillar','blueberry'],migrate:true,disperser:true,roles:['disperser'],weight:[.07,.09],height:[.23,.28],speed:.65,sense:6,meta:.006,bite:.02,maxAge:70,mature:8,litter:2,cap:30,start:10,aggr:.3},
  {id:'bluejay',name:'Blue jay',model:{t:'bird',c:'#3d6fd0',w:'#2b55b0',b:'#eef1f5',beak:'#222',crest:true,span:11},habitat:'air',diet:['redoak','caterpillar'],disperser:true,roles:['disperser'],weight:[.07,.1],height:[.25,.3],speed:.65,sense:6,meta:.0055,bite:.02,maxAge:80,mature:8,litter:2,cap:20,start:8,aggr:.45},
  {id:'chickadee',name:'Black-capped chickadee',model:{t:'bird',c:'#9a9a90',w:'#7a7a72',b:'#f2efe6',head:'#151515',beak:'#222',span:8},habitat:'air',diet:['caterpillar','mayfly'],weight:[.01,.014],height:[.12,.15],speed:.6,sense:6,meta:.007,maxAge:60,mature:6,litter:3,cap:30,start:12,aggr:.3},
  {id:'goose',name:'Canada goose',model:{t:'bird',c:'#7a6a5a',w:'#5a4e44',b:'#d8d0c4',head:'#151515',beak:'#151515',neckLong:true,span:20},habitat:'air',diet:['lawn','clover'],migrate:true,weight:[3,6],height:[.75,1.1],speed:.65,sense:7,meta:.0045,bite:.06,maxAge:120,mature:15,litter:3,cap:25,start:10,aggr:.5},
  {id:'bear',name:'Black bear',model:{t:'quad',c:'#24201e',b:'#2e2926',d:'#141210',len:15,bh:9.5,leg:7,head:6,snout:4,snoutC:'#8a6a4a',ear:'round',tail:'short'},diet:['blueberry','redoak','carrion','bluegill','caterpillar','worm'],climb:'tree',hibernate:true,fishes:true,roles:['disperser'],disperser:true,note:'Black bears are back in Massachusetts. They mostly eat berries, acorns and insects, sometimes fish and carrion, and they sleep through the winter in a den.',weight:[60,200],height:[.7,1],speed:.45,sense:8,meta:.0035,bite:.07,maxAge:200,mature:30,litter:2,cap:5,start:2,aggr:.55},
  {id:'nfox',swims:true,name:'Red fox',model:{t:'quad',c:'#d9692a',b:'#f5efe6',d:'#2b2420',len:9,bh:5,leg:7,head:4.5,snout:4,ear:'point',tail:'bushy',tip:'#fbfbf6'},diet:['cottontail','squirrel','blueberry','carrion'],weight:[4,7],height:[.35,.5],speed:.55,sense:7,meta:.0045,maxAge:100,mature:15,litter:2,cap:12,start:4,aggr:.5,on:true},
  {id:'ncoyote',swims:true,name:'Eastern coyote',model:{t:'quad',c:'#8f7a5e',b:'#e2d6c2',len:11,bh:6,leg:9,head:5,snout:5,ear:'point',tail:'bushy'},diet:['cottontail','squirrel','raccoon','wtdeer','carrion'],weight:[13,22],height:[.55,.7],speed:.58,sense:8,meta:.004,maxAge:120,mature:16,litter:2,cap:10,start:3,aggr:.65},
  {id:'rthawk',name:'Red-tailed hawk',model:{t:'bird',c:'#7a4a2e',w:'#5a3520',b:'#efe2cf',beak:'#e8c35a',tailC:'#b5552f',span:18},habitat:'air',diet:['squirrel','cottontail','chickadee'],weight:[1,1.4],height:[.45,.6],speed:.8,sense:9,meta:.0042,maxAge:120,mature:18,litter:1,cap:8,start:3,aggr:.5},
  {id:'nvulture',name:'Turkey vulture',model:{t:'bird',c:'#2e2a28',w:'#3d3734',head:'#c0453a',beak:'#eee',span:22},habitat:'air',diet:['carrion'],migrate:true,roles:['scavenger'],weight:[1.5,2.2],height:[.65,.8],speed:.7,sense:10,meta:.0035,bite:.06,maxAge:150,mature:20,litter:2,cap:8,start:4,aggr:.2}],
 invasives:[
  {id:'spongy',name:'Spongy moth',model:{t:'cat',c:'#6a5a4a',dots:'#c0453a'},diet:['redoak','maple','pine'],defoliate:true,weight:[.001,.002],height:[.04,.06],speed:.2,sense:3,meta:.007,thirst:.002,bite:.03,maxAge:30,mature:3,litter:4,cap:260,start:25,aggr:.05,tough:.2,
   note:'Spongy moth caterpillars strip the leaves off oaks and maples. Big outbreaks can kill whole stands of trees.'},
  {id:'knotweed',plant:true,name:'Japanese knotweed',kind:'cane',color:[120,170,60],grow:.05,spread:.05,water:.35,minT:4,maxT:36,food:.2,floor:.05,seedN:25,invasive:true,tough:.3,nearWater:true,
   note:'Japanese knotweed takes over riverbanks, shades out native plants, and regrows from its roots after you cut it.'}]
}
};
BIOMES.campus=Object.assign({},BIOMES.nobles,{name:'Nobles campus (Dedham, MA)',water:'campus',
 animals:[...BIOMES.nobles.animals,
  {id:'george',name:'George Pinkas',model:{t:'human',c:'#24365e',pants:'#b9a37c',skin:'#e6b896',hair:'#4a3626'},diet:['cottontail','squirrel','wtdeer','goose','bluegill','bass','raccoon','beaver','nfox','ncoyote','bear','robin','bluejay','chickadee','heron','rthawk'],
   unique:true,immortal:true,noBreed:true,drinks:false,fishes:true,swims:true,walkOnWater:true,roles:['apex'],eatKgGame:6,weight:[70,80],height:[1.7,1.85],speed:.66,sense:10,meta:.004,maxAge:1e9,mature:0,litter:0,cap:1,start:1,aggr:1,
   note:'⚠️ Apex predator. George Pinkas is a human: there can only ever be one of him, he never dies, he never has young, and he can walk on water. Instead of breeding he hunts and eats a lot of animals (about 6 kg of food a day).'}],
 desc:'The real Nobles campus, traced from the school\'s campus map: the Castle, Shattuck, the MAC, the fields, roads and parking lots on a wooded hill above the Charles River and Motley Pond. North is to the left. Same plants and animals as the deciduous forest.'});
BIOMES.rainforest={name:'Amazon rainforest',temp:26,tempAmp:1.5,precip:.85,sun:.7,soil:.35,coat:.1,treeFrac:.46,canopy:5,
 seasonPrecip:[1.25,1.15,.6,.8],seasonSun:[.9,.95,1.1,1],seasonNames:['Rainy','Rainy','Dry','Dry'],ground:[92,104,58],water:'amazon',
 desc:'Lowland Amazon rainforest along a big river: towering kapok and Brazil nut trees, fig trees full of monkeys and toucans, and a river with piranhas, caimans and giant water lilies. Warm all year, with a rainy season and a dry season instead of summer and winter.',
 micro:{id:'microbes',name:'Fungi & soil bacteria',on:true},
 plants:[
  {id:'rfherb',name:'Forest-floor herbs',kind:'grass',color:[70,130,60],grow:.03,spread:.025,water:.4,minT:15,maxT:40,food:.9,floor:.05,start:.35,on:true},
  {id:'rffern',name:'Ferns & seedlings',kind:'fern',color:[60,125,58],grow:.022,spread:.012,water:.5,minT:15,maxT:40,food:.6,floor:.1,start:.06,on:true},
  {id:'heliconia',name:'Heliconia',kind:'flower',tall:true,color:[220,50,40],pollen:true,grow:.03,spread:.016,water:.5,minT:16,maxT:40,food:1.3,floor:.05,start:.04,on:true},
  {id:'passion',name:'Passionflower vine',kind:'flower',color:[150,90,200],pollen:true,grow:.03,spread:.016,water:.45,minT:16,maxT:40,food:1.3,floor:.05,start:.03},
  {id:'bromeliad',name:'Bromeliad',kind:'flower',color:[230,70,110],pollen:true,grow:.025,spread:.012,water:.5,minT:16,maxT:40,food:1.1,floor:.05,start:.03},
  {id:'acai',name:'Açaí palm',kind:'palm',evergreen:true,nearWater:true,pollen:true,fruit:[70,30,80],color:[70,130,60],grow:.01,spread:.004,water:.55,minT:16,maxT:40,food:1.6,floor:.3,start:.05,on:true},
  {id:'cecropia',name:'Cecropia',kind:'tree',jungle:8,evergreen:true,src:'brit_cecropia',fact:'a very fast-growing tree of forest gaps; it houses Azteca ants that guard its leaves, and three-toed sloths love to eat it',color:[120,160,120],grow:.013,spread:.004,water:.45,minT:16,maxT:40,food:.8,floor:.4,start:.055,on:true},
  {id:'fig',name:'Strangler fig',kind:'tree',jungle:10,evergreen:true,fruit:[160,80,60],src:'pbs_brazilnut',fact:'grows roots down around another tree and can strangle even a huge Brazil nut tree over a few decades; its figs feed monkeys, birds and peccaries',color:[64,118,52],grow:.009,spread:.002,water:.45,minT:16,maxT:40,food:1.1,floor:.4,start:.042,on:true},
  {id:'brazilnut',name:'Brazil nut tree',kind:'tree',tall:true,jungle:12,evergreen:true,pollen:true,fruit:[120,85,50],src:'brit_brazilnut',fact:'only big orchid bees can get into its flowers to pollinate them, and agoutis spread its seeds',color:[52,100,46],grow:.007,spread:.0015,water:.4,minT:16,maxT:40,food:.9,floor:.4,start:.02},
  {id:'kapok',name:'Kapok tree',kind:'tree',tall:true,jungle:15,src:'gwr_kapok',fact:'the tallest rainforest tree, up to 60 m, poking out above the canopy; it drops its leaves in the dry season',color:[78,128,58],grow:.009,spread:.0018,water:.4,minT:16,maxT:40,food:.5,floor:.4,start:.015,on:true},
  {id:'wlily',name:'Giant water lily',kind:'lily',aquatic:true,shallow:2,src:'bristol_lily',fact:'floating pads up to 2 m across that can hold the weight of a small child',color:[70,140,60],grow:.03,spread:.015,minT:18,maxT:40,food:1,floor:.05,start:.2,on:true},
  {id:'rfalgae',name:'River algae',kind:'algae',aquatic:true,color:[80,130,80],grow:.05,spread:.05,minT:10,maxT:40,food:1,floor:.05,start:.5,on:true}],
 animals:[
  {id:'leafant',name:'Leafcutter ants',model:{t:'ant',c:'#a0461e'},diet:['rfherb','rffern','cecropia','passion','kapok'],roles:['engineer'],note:'Leafcutter ants don\'t eat the leaves they cut. They carry them underground to grow a fungus garden, and eat the fungus.',weight:[.00001,.00002],height:[.005,.01],speed:.18,sense:3,meta:.005,thirst:.001,bite:.015,maxAge:40,mature:3,litter:4,cap:200,start:80,aggr:.2,on:true},
  {id:'morpho',name:'Blue morpho butterfly',model:{t:'butterfly',c:'#2f7de0'},habitat:'air',diet:['fig','passion','heliconia','bromeliad'],pollinator:true,roles:['pollinator'],eff:2.2,weight:[.0005,.0008],height:[.12,.15],speed:.4,sense:7,meta:.0045,bite:.01,maxAge:40,mature:3,litter:3,cap:70,start:25,aggr:.05,on:true},
  {id:'orchidbee',name:'Orchid bee',model:{t:'bee',c:'#36b37e'},habitat:'air',diet:['brazilnut','heliconia','passion','bromeliad'],pollinator:true,roles:['pollinator','keystone'],note:'Big orchid bees are among the few insects strong enough to push into Brazil nut flowers. No orchid bees, no Brazil nuts.',eff:2.2,weight:[.0003,.0006],height:[.02,.025],speed:.45,sense:7,meta:.0045,bite:.008,maxAge:40,mature:3,litter:3,cap:100,start:40,aggr:.2,on:true},
  {id:'dartfrog',name:'Dyeing poison frog',model:{t:'frog',c:'#f2d12c',s:'#1d1d1d',l:'#2b6fd0'},diet:['leafant','detritus'],note:'Bright colors warn predators that this frog is poisonous: its skin is covered in toxins, so almost nothing eats it. It eats ants plus tiny mites and springtails in the leaf litter (shown here as eating from the dead-leaf layer).',weight:[.004,.008],height:[.03,.05],speed:.28,sense:6,meta:.005,thirst:.002,bite:.02,maxAge:120,mature:20,litter:3,cap:60,start:20,aggr:.1,camo:.1,on:true},
  {id:'tetra',name:'Cardinal tetra',model:{t:'fish',c:'#2a6fd6',b:'#d63a3a',len:6,h:2.2},habitat:'water',diet:['rfalgae'],weight:[.0001,.0002],height:[.02,.03],speed:.4,sense:5,meta:.006,maxAge:40,mature:6,litter:4,cap:220,start:60,aggr:.05,on:true},
  {id:'piranha',name:'Red-bellied piranha',model:{t:'fish',c:'#7d8790',b:'#d8432e',len:9,h:5},habitat:'water',diet:['tetra','tilapia','carrion','detritus'],roles:['scavenger'],note:'Piranhas mostly eat smaller fish, nipped-off fins, insects and dead animals, plus seeds and plant bits that fall into the river. Attacks on big, healthy animals are rare.',weight:[.5,2],height:[.2,.3],speed:.5,sense:6,meta:.004,maxAge:300,mature:40,litter:3,cap:50,start:26,aggr:.6,on:true},
  {id:'spinyrat',name:'Spiny rat',model:{t:'quad',c:'#7a5a3a',b:'#c9b08a',len:6,bh:3.6,leg:2.6,head:3.6,snout:2.6,ear:'round',tail:'thin'},diet:['fig','acai','rffern','brazilnut'],note:'One of the most common mammals on the rainforest floor. Spiny rats eat fallen fruit and seeds, and they are the main food of ocelots.',weight:[.3,.5],height:[.08,.12],speed:.45,sense:5,meta:.006,bite:.03,maxAge:120,mature:10,litter:3,cap:60,start:24,aggr:.1,on:true},
  {id:'capy',name:'Capybara',model:{t:'quad',c:'#8c6a45',b:'#9e7b55',len:12,bh:7.5,leg:5,head:5.5,snout:3,ear:'round',tail:'none'},habitat:'amph',diet:['rfherb','wlily','rffern'],swims:true,note:'The world\'s biggest rodent. Capybaras graze along riverbanks and escape into the water when a jaguar shows up.',weight:[35,65],height:[.5,.6],speed:.45,sense:6,meta:.004,bite:.08,maxAge:300,mature:30,litter:3,cap:30,start:12,aggr:.2,on:true},
  {id:'agouti',name:'Agouti',model:{t:'quad',c:'#b5793a',b:'#c99a62',len:8,bh:5,leg:5,head:4.5,snout:3,ear:'round',tail:'none'},diet:['brazilnut','fig','acai','rffern'],disperser:true,roles:['disperser','keystone'],note:'Agoutis can crack Brazil nut pods with their teeth. They bury spare nuts and forget some, which plants new Brazil nut trees.',weight:[3,5],height:[.2,.3],speed:.55,sense:6,meta:.005,bite:.05,maxAge:300,mature:30,litter:2,cap:60,start:24,aggr:.15,on:true},
  {id:'sloth',name:'Three-toed sloth',model:{t:'sloth',c:'#8a7c66'},diet:['cecropia','fig','kapok'],climb:'tree',arboreal:true,drinks:false,note:'Sloths move so slowly that algae grows in their fur. They come down from the trees only about once a week, and get almost all their water from leaves. On the ground they can barely walk and have to drag themselves along with their claws, so they stay up in the trees where jaguars and ocelots rarely reach them. Harpy eagles still can.',weight:[2.3,6.2],height:[.45,.7],speed:.07,sense:4,meta:.0025,bite:.03,maxAge:300,mature:30,litter:1,cap:40,start:16,aggr:.05,camo:.45,on:true},
  {id:'howler',name:'Red howler monkey',model:{t:'monkey',c:'#a3452a',d:'#6e2a18'},diet:['fig','cecropia','kapok','acai','passion'],climb:'tree',drinks:false,note:'A howler monkey\'s call can be heard kilometers away through the forest. They mostly eat leaves and fruit, plus flowers and vines.',weight:[4.5,7.6],height:[.45,.7],speed:.4,sense:7,meta:.004,bite:.05,maxAge:300,mature:30,litter:1,cap:30,start:12,aggr:.25,on:true},
  {id:'tapir',name:'Lowland tapir',model:{t:'quad',c:'#3a3633',b:'#4a4540',len:15,bh:8.5,leg:7,head:5.5,snout:6,ear:'round',tail:'short',hoof:true},diet:['rffern','rfherb','fig','acai','cecropia'],swims:true,disperser:true,roles:['disperser'],note:'Tapirs swallow fruit whole and spread the seeds in their dung, which is why they are called "gardeners of the forest".',weight:[150,250],height:[.75,1.1],speed:.45,sense:6,meta:.0035,bite:.1,maxAge:300,mature:30,litter:1,cap:10,start:5,aggr:.3},
  {id:'peccary',name:'Collared peccary',model:{t:'quad',c:'#4e4a44',b:'#5c574f',mane:'#3a3632',len:10,bh:6.5,leg:5,head:5,snout:4,snoutC:'#3d3935',ear:'point',tail:'short',hoof:true},diet:['acai','fig','rfherb','rffern','brazilnut'],weight:[14,25],height:[.4,.5],speed:.5,sense:6,meta:.0045,bite:.07,maxAge:300,mature:30,litter:2,cap:30,start:12,aggr:.4},
  {id:'toucan',name:'Toco toucan',model:{t:'bird',c:'#151515',w:'#111',b:'#f3f0e6',head:'#151515',beak:'#f08a24',beakLen:11,span:15},habitat:'air',diet:['fig','acai','cecropia'],disperser:true,roles:['disperser'],weight:[.5,.9],height:[.55,.65],speed:.65,sense:8,meta:.005,bite:.04,maxAge:300,mature:30,litter:3,cap:20,start:8,aggr:.3,on:true},
  {id:'macaw',name:'Scarlet macaw',model:{t:'bird',c:'#d8261e',w:'#2a5fc0',b:'#d8261e',head:'#d8261e',beak:'#e8e0d0',tailC:'#d8261e',span:18},habitat:'air',diet:['brazilnut','fig','acai'],weight:[1,1.1],height:[.8,.9],speed:.7,sense:8,meta:.0045,bite:.05,maxAge:300,mature:30,litter:3,cap:20,start:10,aggr:.3},
  {id:'ocelot',name:'Ocelot',model:{t:'quad',c:'#c9a063',b:'#efe1c4',spots:'#2a1d10',len:10,bh:5.5,leg:5,head:4.8,snout:2.5,ear:'round',tail:'thin'},diet:['spinyrat','agouti','toucan'],climb:'tree',swims:true,fishes:true,weight:[8,15],height:[.4,.5],speed:.55,sense:8,meta:.0032,maxAge:300,mature:30,litter:2,cap:12,start:4,aggr:.6},
  {id:'jaguar',name:'Jaguar',model:{t:'quad',c:'#d29a3c',b:'#f1dfb8',spots:'#2a1d10',len:14,bh:7.5,leg:6.5,head:6,snout:3,ear:'round',tail:'thin'},diet:['capy','peccary','caiman'],swims:true,fishes:true,climb:'tree',roles:['keystone'],note:'The biggest cat in the Americas. For its size, the jaguar has the strongest bite of any big cat, strong enough to kill caimans and crack turtle shells.',weight:[57,113],height:[.68,.76],speed:.6,sense:8,meta:.004,maxAge:300,mature:30,litter:2,cap:4,start:2,aggr:.9},
  {id:'harpy',name:'Harpy eagle',model:{t:'bird',c:'#7e8288',w:'#3a3c40',b:'#f0eeea',head:'#9a9ea4',beak:'#1d1d1d',span:24},habitat:'air',diet:['sloth','howler'],note:'One of the biggest eagles in the world. It flies below the canopy and snatches sloths and monkeys right out of the trees.',weight:[4,9],height:[.9,1.05],speed:.75,sense:10,meta:.0028,maxAge:300,mature:30,litter:1,cap:6,start:3,aggr:.8},
  {id:'anaconda',name:'Green anaconda',model:{t:'snake',c:'#4d5a2a',s:'#1d2414'},habitat:'amph',diet:['capy','peccary','agouti','spinyrat','piranha'],swims:true,weight:[30,100],height:[.3,.4],speed:.25,sense:6,meta:.0015,maxAge:300,mature:30,litter:3,cap:5,start:3,aggr:.7},
  {id:'caiman',name:'Spectacled caiman',model:{t:'croc',c:'#5d5b3a',b:'#c9c29a'},habitat:'amph',diet:['piranha','tilapia','capy'],swims:true,fishes:true,weight:[14,40],height:[.3,.4],speed:.45,sense:6,meta:.002,maxAge:300,mature:30,litter:3,cap:8,start:4,aggr:.6}],
 invasives:[
  {id:'tilapia',name:'Nile tilapia',model:{t:'fish',c:'#7c8a8e',b:'#c9cfc8',stripe:'#55605f',len:10,h:5},habitat:'water',diet:['rfalgae','wlily'],weight:[.5,2],height:[.2,.3],speed:.45,sense:6,meta:.004,maxAge:300,mature:30,litter:3,cap:90,start:20,aggr:.4,
   note:'An African fish that escaped from fish farms. In one Amazon stream, tilapia made up about 73% of all cichlid fish by weight, crowding out the native kinds.'}]
};
// New plants are eaten by whoever eats the similar plant named in 'like' (e.g. big bluestem by every grass eater).
for(const B of Object.values(BIOMES)) for(const p of B.plants) if(p.like) for(const a of [...B.animals,...(B.invasives||[])]) if(a.diet && a.diet.includes(p.like) && !a.diet.includes(p.id)) a.diet.push(p.id);
// Food that isn't a living plant or animal. Decomposers and scavengers eat these.
const LAYERS={carrion:{arr:'carr',food:2.2,name:'carrion (dead animals)'},dung:{arr:'poop',food:.7,name:'dung'},detritus:{arr:'det',food:.9,name:'dead plants & leaves'}};
const ROLE_INFO={
  keystone:'Keystone species: has a much bigger effect on the ecosystem than its numbers suggest. Try removing it and watch what changes.',
  engineer:'Ecosystem engineer: physically reshapes the habitat.',
  pollinator:'Pollinator: flowers, berries and cacti spread much faster when pollinators are around.',
  decomposer:'Decomposer: breaks down dead things and waste, returning nutrients to the soil.',
  scavenger:'Scavenger: eats carrion (dead animals).',
  disperser:'Seed disperser: carries and plants the seeds of plants it eats.',
  migrant:'Migrates: leaves in the fall and comes back in the spring.',
  apex:'Apex predator: at the very top of the food chain. Nothing hunts it.'};

/* =========================================================================
   2. CORE SIMULATION
   ========================================================================= */
const COLS=72, ROWS=45, N=COLS*ROWS;
const AREA=N/5760;       // populations are scaled to the map size
const TPD=24;            // ticks per day
const DPS=15;            // days per season (one sim year = 60 days)
const YEAR=DPS*4;
const GROW_T=40/YEAR;   // plants grow a real year's worth per sim year, so a longer year means slower daily growth
const SEASONS=['Spring','Summer','Fall','Winter'];
const R=Math.random;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const randn=()=>(R()+R()+R()-1.5)*1.15;
const LAND=0, WATER=1, ROCK=2, CAVE=3, ARCH=4, BURROW=5, BUILD=6;
// zones (campus): 0 wild, 1 mowed field/lawn, 2 road, 3 parking lot, 4 tennis court, 5 pool, 6 path
const Z_FIELD=1, Z_ROAD=2, Z_LOT=3, Z_COURT=4, Z_POOL=5, Z_PATH=6;
// Plant growth calibration: BIO_G converts the model's plant growth into g of plant matter per m² (fixed
// so the default prairie grows like Konza Prairie); PROD scales each biome so the others match their own data.
const BIO_G=525, PROD={plains:1,desert:.85,arctic:.9,ocean:1,nobles:1.5,campus:1.5,rainforest:6};
const REFUGE=.15;
const effN=id=>S.eff&&S.eff[id]!==undefined?S.eff[id]:(S.counts[id]||0);   // population in 'full dots' (groups can be partly eaten)   // prey below this share of their population cap become very hard for predators to find
const MUTSD=[0,.06,.15];   // evolution speed: off, normal, fast
let MUT=1;
let S=null;

function normAnimal(d,B){
  const o=Object.assign({habitat:'land',aggr:.3,litter:1,bite:.04,thirst:.005,eff:1.2,cold:false,tough:1,roles:[]},d);
  o.drinks = d.drinks!==undefined ? d.drinks : (o.habitat==='land' && d.weight[1]>=.01);   // tiny animals get their water from food
  o.type='animal';
  o.cap=Math.max(3,Math.round(d.cap*AREA*1.15));
  o.start=Math.max(2,Math.round(d.start*AREA*1.15));
  o.coat0=d.coat!==undefined?d.coat:(d.cold?.85:B.coat);
  o.camo0=d.camo!==undefined?d.camo:.3;
  o.ecto = d.ecto!==undefined ? d.ecto : ['hopper','bee','butterfly','worm','beetle','ant','cat','snake','lizard','tortoise','frog','croc'].includes(d.model.t);   // cold-blooded: goes dormant in the cold
  o.roles=[...o.roles]; if(o.migrate&&!o.roles.includes('migrant')) o.roles.push('migrant');
  applyReal(o);
  if(!o.swarm && !o.unique && o.start<6) o.start=Math.min(o.cap,6);
  if(o.unique){ o.start=1; o.cap=1; }   // start with at least ~3 females so a breeding population exists
  return o;
}
// --- Turn real-world numbers (data.js) into simulation numbers ---------------------------
// Daily food need, in kg/day. Measured where we have it; otherwise scaled from a measured animal
// of the same group with Nagy et al. (1999) exponents.
function dailyFood(o,M){
  const r=o.real, t=o.model.t;
  if(r.eat){ o.eatHow='measured'; return r.eat; }
  if(r.eatPct){ o.eatHow='measured ('+Math.round(r.eatPct*100)+'% of body weight a day)'; return r.eatPct*M; }
  if(t==='bird'||t==='ground'){ o.eatHow='scaled from the red-tailed hawk (birds ∝ mass^0.681)'; return .126*Math.pow(M/1.2,.681); }
  if(t==='snake'||t==='lizard'||t==='tortoise'||t==='croc'||t==='frog'){ o.eatHow='estimate (reptiles need far less food than mammals)'; return .615*Math.pow(M/5.5,.889)/20; }
  if(t==='fish'||t==='shark'){ o.eatHow='estimate (~3% of body weight a day, like the bass data)'; return .03*M; }
  if(t==='star'||t==='crab'||t==='urchin'){ o.eatHow='estimate (~2% of body weight a day)'; return .02*M; }
  o.eatHow='scaled from the red fox (mammals ∝ mass^0.734)'; return .615*Math.pow(M/5.5,.734);
}
function applyReal(o){
  if(o.unique){ o.real={}; o.rep=1; o.fish=false; o.swarm=false; o.mass=(o.weight[0]+o.weight[1])/2; o.mature=0; o.maxAge=1e9; o.per=0; o.born=[]; o.gap=YEAR; o.eatKg=o.eatKgGame; o.eatHow='set for the game: he eats a lot'; return; }
  const r=(typeof REAL!=='undefined'&&REAL[o.id])||{};
  o.real=r; o.rep=r.rep||1; o.fish=!!r.fish; o.wetFood=r.wet||0;   // share of its water that comes from its food
  if(r.wet>=1) o.drinks=false;                                       // never needs to drink at all
  o.mass=(o.weight[0]+o.weight[1])/2;
  o.swarm = !!r.swarm || r.mat===undefined;        // swarms keep the simple breeding rules
  if(o.swarm){ o.mature=Math.max(2,Math.round(o.mature*YEAR/40)); o.maxAge=Math.round(o.maxAge*YEAR/40); }   // swarm settings were tuned for a 40-day year
  if(!o.swarm){
    o.mature=Math.max(2,Math.round(r.mat*YEAR));     // real years -> sim years
    o.maxAge=Math.max(o.mature+5,Math.round(r.life*YEAR));
    if(!r.fish) o.litter=r.lit*(r.surv||1);         // average young per litter (surv: share of eggs/babies that survive the first weeks, for big clutches)
    o.per=r.per; o.born=r.born;
    // days between litters: spread the year's litters across the birth season (or skip years)
    o.gap = r.per>=1 ? Math.max(1,r.born.length*DPS/r.per) : YEAR/r.per;
  }
  if(o.diet.some(id=>id!=='carrion')) o.eatKg=dailyFood(o,o.mass);
}
const meatEach=p=>p.weight*(p.weight<1?1:.7);   // small prey are eaten whole; big prey ~70% is meat
const edibleKg=p=>meatEach(p)*(p.n||1);         // a dot can be a group (herd, school, swarm) of p.n animals
function litterDraw(m){ const lo=Math.floor(m); let k=lo+(R()<m-lo?1:0); if(m>=2&&R()<.3) k+=R()<.5?-1:1; return Math.max(1,k); }
function normPlant(d){ return Object.assign({water:.3,floor:.05,start:0,shallow:0,flammable:1},d,{type:'plant'}); }

function newWorld(key){
  const B=BIOMES[key];
  S={key,B,tick:0,day:0,nextId:1,animals:[],
     plants:B.plants.map(normPlant), species:B.animals.map(d=>normAnimal(d,B)), micro:Object.assign({type:'microbe'},B.micro),
     micOn:!!B.micro.on,
     terr:new Uint8Array(N), elev:new Float32Array(N), plant:new Int16Array(N).fill(-1), bio:new Float32Array(N),
     soil:new Float32Array(N), moist:new Float32Array(N), litter:new Float32Array(N), bones:new Float32Array(N),
     poop:new Float32Array(N), carr:new Float32Array(N), det:new Float32Array(N), mic:new Float32Array(N), dam:new Uint8Array(N), lowW:new Uint8Array(N), wasTree:new Uint8Array(N),
     fire:new Uint8Array(N), burnt:new Float32Array(N), rhiz:new Int16Array(N).fill(-1), torn:new Float32Array(N), flood:new Uint8Array(N), mud:new Float32Array(N), scar:new Float32Array(N),
     wdist:new Int16Array(N), ldist:new Int16Array(N), zone:new Uint8Array(N), bh:new Uint8Array(N), pid:new Int16Array(N).fill(-1), places:[], canopy:new Uint8Array(N),
     fires:[], history:[], counts:{}, pcounts:{}, rain:{start:0,len:0}, raining:false, drought:0, storm:0,
     introduced:{}, extinct:{}, everAlive:{}, deaths:{}, log:[], follow:null, distDirty:false, avgMoist:.5,
     co2:420, o2:20.95, sealed:false, climate:0, poll:0, flux:{photo:0,resp:0,decomp:0,fire:0,presp:0},
     away:{}, thist:{}, base:{}, damCount:0, burrowCount:0, avgSoil:0,
     prod:(typeof PROD!=='undefined'&&PROD[key])||1, kstat:{}, fireDebt:0, burnedYr:0, annG:0, yrStats:[], ice:0, tornado:null, floodEv:null, truck:null, truckWait:0, denLog:{}, wakeLog:{}, wlev:0, soak:0, dams:[], nests:[]};
  indexDefs(); genMap(); computeDist(); seedPlants();
  if(B.water==='campus'){ const lawn=S.plants.findIndex(p=>p.id==='lawn'); for(let i=0;i<N;i++) if(S.zone[i]===Z_FIELD){ S.plant[i]=lawn; S.bio[i]=.75+R()*.2; } }   // mowed athletic fields
  S.landN=0; for(let i=0;i<N;i++) if(S.terr[i]===LAND) S.landN++;
  budgetCaps(sp=>sp.on);
  for(const sp of S.species) if(sp.on) spawn(sp,sp.start,true);
  if(S.micOn) S.mic.fill(.15);
  envUpdate(); sample();
  addLog('A new '+B.name.toLowerCase()+' world begins. Add more species from the list.');
}
function addLog(t){ S.log.unshift({day:S.day,t}); if(S.log.length>8) S.log.pop(); }

// How many hunters can the prey support? Prey production per year (real litter sizes) shared among
// the hunters that eat it, divided by each hunter's real food need for a sim year. Only ~25% of
// prey production can be taken without wiping the prey out.
function budgetCaps(isHere){
  isHere=isHere||(sp=>(S.counts[sp.id]||0)>0||(S.away[sp.id]||[]).length>0);
  for(const sp of S.species){
    if(!sp.preyDiet.size || !sp.eatKg || sp.unique) continue;
    const plantShare=sp.plantDiet.size/(sp.plantDiet.size+sp.preyDiet.size+sp.layerDiet.length);
    if(plantShare>=.5) continue;           // mostly a plant eater (bears, raccoons)
    let kg=0;
    for(const id of sp.preyDiet){ const q=S.def[id]; if(!isHere(q)) continue; const young=q.swarm?3:(q.litter||1)*(q.per||1)/2;
      const share=Math.max(1,S.species.filter(h=>h.preyDiet.has(id)&&isHere(h)).length);
      kg+=q.cap*q.rep*q.mass*young*(q.mass<1?1:.7)/share; }
    const c=Math.round(kg*.25/(sp.eatKg*sp.rep*YEAR));
    sp.capBase=sp.capBase||sp.cap; sp.cap=clamp(c,sp.mass>100?2:3,sp.capBase); sp.start=Math.min(sp.start,sp.cap);
  }
}
function indexDefs(){
  S.def={};
  S.plants.forEach((p,i)=>{ p.idx=i; S.def[p.id]=p; });
  S.species.forEach(s=>{ S.def[s.id]=s; });
  S.def[S.micro.id]=S.micro;
  for(const s of S.species){
    s.plantDiet=new Set(); s.preyDiet=new Set(); s.predators=new Set();
    s.layerDiet=s.diet.filter(x=>LAYERS[x]);
    for(const id of s.diet){ const d=S.def[id]; if(!d) continue; if(d.type==='plant') s.plantDiet.add(d.idx); else if(d.type==='animal') s.preyDiet.add(id); }
    s.eatsPlants=s.plantDiet.size>0; s.eatsAnimals=s.preyDiet.size>0; s.forages=s.eatsPlants||s.layerDiet.length>0;
  }
  for(const s of S.species) for(const id of s.preyDiet) S.def[id].predators.add(s.id);
}

// --- map generation -------------------------------------------------------
function noiseGrid(sc){
  const gw=Math.ceil(COLS/sc)+2, gh=Math.ceil(ROWS/sc)+2, g=[];
  for(let i=0;i<gw*gh;i++) g.push(R());
  return (x,y)=>{ const fx=x/sc, fy=y/sc, ix=Math.floor(fx), iy=Math.floor(fy), tx=fx-ix, ty=fy-iy;
    const sx=tx*tx*(3-2*tx), sy=ty*ty*(3-2*ty);
    const at=(a,b)=>g[clamp(b,0,gh-1)*gw+clamp(a,0,gw-1)];
    const a=at(ix,iy), b=at(ix+1,iy), c=at(ix,iy+1), d=at(ix+1,iy+1);
    return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy; };
}
function genMap(){
  const B=S.B, n1=noiseGrid(11), n2=noiseGrid(4);
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++){
    const i=y*COLS+x;
    S.elev[i]=clamp(n1(x,y)*.8+n2(x,y)*.3-.05,0,1);
    S.terr[i]=LAND;
    S.soil[i]=clamp(B.soil*(.75+.5*n2(x+40,y+40)),0,1);
    S.moist[i]=clamp(B.precip+.2,0,1);
    S.det[i]=.1+R()*.25;   // leaf litter already on the ground
  }
  const setW=i=>{ S.terr[i]=WATER; S.elev[i]=Math.min(S.elev[i],.08); };
  const pond=(cx,cy,r)=>{ for(let y=-r-1;y<=r+1;y++) for(let x=-r-1;x<=r+1;x++){ const X=cx+x, Y=cy+y;
      if(X<0||Y<0||X>=COLS||Y>=ROWS) continue; if(x*x+y*y<=r*r+R()*r) setW(Y*COLS+X); } };
  const W=B.water;
  if(W==='campus'){ genCampus(n1,n2); addCavesArches(W); return; }
  if(W==='lake'){ for(let i=0;i<N;i++) if(S.elev[i]<.2) setW(i); pond(15+(R()*42|0),10+(R()*25|0),4); }
  else if(W==='oasis'){ pond(10+(R()*20|0),8+(R()*28|0),3); pond(42+(R()*20|0),8+(R()*28|0),3); }
  else if(W==='sea'){ for(let x=0;x<COLS;x++){ const shore=ROWS*.7+(n1(x,7)-.5)*12; for(let y=0;y<ROWS;y++) if(y>shore) setW(y*COLS+x); } pond(8+(R()*50|0),6+(R()*15|0),2); }
  else if(W==='ocean'){ for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++){ const i=y*COLS+x;
      const shore=x<5+(n2(0,y)-.5)*5; const dx=x-48, dy=(y-22)*1.3; const island=Math.sqrt(dx*dx+dy*dy)<7+(n1(x,y)-.5)*6;
      if(!shore&&!island) setW(i); else S.elev[i]=Math.max(S.elev[i],.3); } }
  else if(W==='amazon'){ for(let x=0;x<COLS;x++){ const cy=ROWS*.62+Math.sin(x*.11)*5+Math.sin(x*.05+2)*3, w=2.6+Math.sin(x*.2)*.5;   // a wide, slow river
      for(let y=0;y<ROWS;y++) if(Math.abs(y-cy)<w) setW(y*COLS+x); }
    pond(12+(R()*45|0),6+(R()*8|0),3);                                                            // an oxbow lake in the forest
    for(const sx of [14+(R()*8|0),50+(R()*8|0)]) for(let y=0;y<ROWS;y++){ const x=Math.round(sx+Math.sin(y*.35+sx)*2.5); if(x>=0&&x<COLS) setW(y*COLS+x); } }   // forest streams (igarapés) feeding the river
  else if(W==='river'){ for(let x=0;x<COLS;x++){ const cy=ROWS*.55+Math.sin(x*.14)*6+Math.sin(x*.06+1)*4, w=1.6+x/COLS*1.2;
      for(let y=0;y<ROWS;y++) if(Math.abs(y-cy)<w) setW(y*COLS+x); } }
  for(let i=0;i<N;i++) if(S.terr[i]===LAND && S.elev[i]>.88) S.terr[i]=ROCK;
  if(W!=='ocean'){
    for(let k=0;k<5;k++){ const i=randomLand(); if(i<0) break; const x=i%COLS, y=(i/COLS)|0;   // rocky outcrops
      for(let dy=-1;dy<=1;dy++) for(let dx=-2;dx<=2;dx++){ const X=x+dx,Y=y+dy; if(X<0||Y<0||X>=COLS||Y>=ROWS||Math.abs(dx)+Math.abs(dy)>2||R()<.25) continue; const j=Y*COLS+X; if(S.terr[j]===LAND){ S.terr[j]=ROCK; S.elev[j]=Math.max(S.elev[j],.55); } } }
  }
  addCavesArches(W);
}
// Every world gets a few caves (set into a small rocky hill) and natural stone arches, spread out across the map.
// The ocean gets sea caves and a sea arch on the shore; the campus gets them out in the woods, away from buildings.
function addCavesArches(W){
  const spots=[], far=i=>spots.every(j=>Math.hypot(i%COLS-j%COLS,((i/COLS)|0)-((j/COLS)|0))>=12);
  const around=(i,r,f)=>{ const x=i%COLS, y=(i/COLS)|0; for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ const X=x+dx, Y=y+dy; if(X>=0&&Y>=0&&X<COLS&&Y<ROWS&&f(Y*COLS+X)) return true; } return false; };
  const ok=i=>{ const x=i%COLS, y=(i/COLS)|0; if(x<3||y<3||x>COLS-4||y>ROWS-3||S.terr[i]!==LAND) return false;
    if(W==='ocean') return around(i,1,j=>S.terr[j]===WATER) && !around(i,0,j=>S.terr[j]!==LAND);            // right on the shore
    if(around(i,1,j=>S.terr[j]===WATER||S.terr[j]===CAVE||S.terr[j]===ARCH)) return false;
    if(W==='campus') return !S.zone[i] && S.pid[i]<0 && !around(i,3,j=>S.terr[j]===BUILD||S.zone[j]===Z_ROAD);
    return true; };
  const pick=()=>{ for(let k=0;k<1500;k++){ const i=R()*N|0; if(ok(i)&&far(i)) return i; } return -1; };
  const nc=W==='campus'?0:W==='ocean'?2:3, na=W==='campus'?1:2;   // no natural caves on the school campus
  for(let k=0;k<nc;k++){ const i=pick(); if(i<0) break; spots.push(i); S.terr[i]=CAVE; S.plant[i]=-1;
    const x=i%COLS, y=(i/COLS)|0; S.elev[i]=Math.max(S.elev[i],.5);
    for(const [dx,dy] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[0,-2]]){ const X=x+dx, Y=y+dy; if(X<0||Y<0||X>=COLS||Y>=ROWS) continue; const j=Y*COLS+X;
      if(S.terr[j]===LAND){ S.terr[j]=ROCK; S.plant[j]=-1; S.elev[j]=Math.max(S.elev[j],.55); } } }      // the rocky hill the cave is dug into
  for(let k=0;k<na;k++){ const i=pick(); if(i<0) break; spots.push(i); S.terr[i]=ARCH; S.plant[i]=-1; }
}

// --- Nobles campus, traced from the school's 2025 campus map (nobles.edu) ----------------------
// Map coordinates are in the map's own units (x: west→east, y: north→south). The map is turned
// so that north is on the LEFT of the screen and Motley Pond / the Charles River are on the right and bottom.
const CAMPUS={
  pond:[[160,860],[230,866],[280,846],[320,850],[400,858],[480,850],[520,843],[600,850],[700,860],[800,866],[880,876]],
  river:[[150,578],[215,600],[255,640],[262,690],[245,745],[215,800],[175,860]],
  blds:[ // name, kind, height(px), [x1,x2,y1,y2]
    ['Henderson Arts Center','brick',11,[400,462,205,275]], ['Lawrence Auditorium & main entrance','brick',11,[428,505,278,330]],
    ['Pratt Middle School','brick',10,[385,425,290,360]], ['Shattuck Schoolhouse','brick',12,[448,515,335,450]],
    ['Baker Science Building','brick',11,[300,346,388,445]], ['Putnam Library & Edgerley Academic Center','glass',12,[354,408,400,475]],
    ['The Frat (residence)','house',8,[378,420,478,508]], ['The Castle','stone',16,[410,470,540,592]], ['The Castle (residence wing)','stone',11,[468,522,555,590]],
    ['Lawson House','house',8,[545,585,255,292]], ['Buildings & Grounds','shed',7,[610,662,215,245]], ['Wiggins Hall','brick',10,[590,650,500,560]],
    ['Bliss Omni & Flood Rink','omni',13,[195,290,500,590]], ['Morrison Athletic Center','brick',13,[280,330,650,773]], ['Morrison Athletic Center','brick',12,[242,282,733,781]],
    ['Saltonstall/Lincoln Boathouse','house',7,[252,280,768,796]], ['Harding Skate House','house',6,[291,308,846,862]], ['Summe House','house',8,[710,745,780,810]],
    ['Faculty house','house',7,[680,722,398,442]], ['Faculty house','house',7,[687,720,468,518]], ['Faculty house','house',7,[675,705,568,596]],
    ['Faculty house','house',7,[628,660,265,300]], ['Faculty house','house',7,[583,610,292,318]], ['Faculty house','house',7,[625,660,330,350]]],
  zones:[ // name, zone, [x1,x2,y1,y2] or {c:[x,y],r} or {poly}
    ['The Beach (quad lawn)',Z_FIELD,[410,450,345,480]],
    ['Keller Field',Z_FIELD,{poly:[[165,82],[350,128],[350,186],[165,186]]}], ['Greene Field ("Castle Field")',Z_FIELD,[372,490,630,700]],
    ["Class of '79 Diamond",Z_FIELD,{c:[434,728],r:34}], ['Almy Field',Z_FIELD,[555,670,638,712]], ['Johnson Field (softball)',Z_FIELD,{c:[565,730],r:22}],
    ['Mason Field',Z_FIELD,[547,657,757,828]], ['Burr Field',Z_FIELD,{poly:[[400,795],[530,750],[556,815],[425,858]]}], ['Turf Playspace',Z_FIELD,[285,315,352,380]],
    ['Rice/Tyng Tennis Courts',Z_COURT,[585,655,397,478]], ['Pools',Z_POOL,[302,394,797,843]], ['Owl Pool',Z_POOL,[582,598,392,408]],
    ['North Lot',Z_LOT,[365,440,112,160]], ['McLeod Lot',Z_LOT,[255,298,385,530]], ['Omni Lot',Z_LOT,[262,325,595,640]], ['Tennis Court Lot',Z_LOT,[515,600,338,362]]],
  roads:[ // name, zone, half-width, points
    ['Campus Drive',Z_ROAD,9,[[600,92],[590,140],[560,175],[500,180],[430,180],[395,210],[375,260],[360,330],[335,400],[322,470],[320,560],[330,600],[385,612],[440,595],[500,585],[560,605],[640,615],[720,628],[780,645],[810,680],[830,750],[845,840],[862,990]]],
    ['Campus Drive',Z_ROAD,9,[[475,180],[472,250],[490,272],[530,265],[565,230],[590,140]]],
    ['Jenny Lane',Z_ROAD,8,[[360,150],[368,110],[420,98],[480,100],[540,125],[590,140]]],
    ['Castle Road',Z_ROAD,8,[[350,365],[400,385],[440,415],[465,445],[468,500],[485,540],[520,545],[550,505]]],
    ['Fraternity Row',Z_ROAD,8,[[320,410],[345,440],[375,490],[410,510],[420,495]]],
    ['Storer Drive',Z_ROAD,8,[[332,600],[340,650],[350,700],[345,730],[370,750],[385,770],[370,780],[345,775]]],
    ['Pool Drive',Z_ROAD,8,[[285,780],[360,790]]],
    ['Putnam Road',Z_ROAD,8,[[530,255],[545,300],[565,345],[600,385],[655,385],[680,400],[690,440]]],
    ['Flood Drive',Z_ROAD,8,[[590,480],[645,488],[665,520],[665,560],[655,610]]], ['Flood Drive',Z_ROAD,8,[[695,480],[670,520]]],
    ['Gleason Road',Z_ROAD,8,[[560,240],[590,265],[620,300]]], ['Saltonstall Drive',Z_ROAD,8,[[585,225],[620,195],[655,175]]],
    ['Pine Street',Z_ROAD,13,[[560,52],[620,100],[700,150],[800,200],[890,250]]],
    ['Gravel road',Z_PATH,7,[[745,380],[745,450],[745,550],[745,650],[740,700],[745,760]]]]
};
function genCampus(n1,n2){
  const toMap=i=>{ const x=i%COLS, y=(i/COLS)|0; return [880-(y+.5)*16, 60+(x+.5)*12.85]; };
  const lerpEdge=(pts,mx)=>{ for(let k=1;k<pts.length;k++) if(mx<=pts[k][0]){ const [a,b]=pts[k-1], [c,d]=pts[k], t=(mx-a)/(c-a||1); return b+(d-b)*clamp(t,0,1); } return pts[pts.length-1][1]; };
  const segD=(px,py,pts,sx,sy)=>{ sx=sx||1; sy=sy||1; px/=sx; py/=sy; let best=1e9; for(let k=1;k<pts.length;k++){ const ax=pts[k-1][0]/sx, ay=pts[k-1][1]/sy, bx=pts[k][0]/sx, by=pts[k][1]/sy, vx=bx-ax, vy=by-ay, t=clamp(((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy||1),0,1), dx=px-ax-vx*t, dy=py-ay-vy*t; best=Math.min(best,Math.hypot(dx,dy)); } return best; };
  const inPoly=(px,py,p)=>{ let ins=false; for(let a=0,b=p.length-1;a<p.length;b=a++){ const [xa,ya]=p[a],[xb,yb]=p[b]; if((ya>py)!==(yb>py) && px<(xb-xa)*(py-ya)/(yb-ya)+xa) ins=!ins; } return ins; };
  const inShape=(mx,my,sh,m)=>Array.isArray(sh)?(mx>=sh[0]-m&&mx<=sh[1]+m&&my>=sh[2]-m&&my<=sh[3]+m):sh.c?Math.hypot(mx-sh.c[0],my-sh.c[1])<=sh.r+m:inPoly(mx,my,sh.poly);
  const place=n=>{ let k=S.places.indexOf(n); if(k<0){ k=S.places.length; S.places.push(n); } return k; };
  const B=S.B;
  for(let i=0;i<N;i++){ const [mx,my]=toMap(i), x=i%COLS, y=(i/COLS)|0;
    const d=Math.hypot(mx-470,(my-400)*1.1);                                   // rocky hilltop around the Castle & Schoolhouse
    S.elev[i]=clamp(.14+.62*Math.exp(-((d/240)**2))+(n2(x,y)-.5)*.12,0,1);
    S.terr[i]=LAND; S.soil[i]=clamp(B.soil*(.75+.5*n2(x+40,y+40)),0,1); S.moist[i]=clamp(B.precip+.2,0,1); S.det[i]=.1+R()*.25;
    if(my>lerpEdge(CAMPUS.pond,mx) || segD(mx,my,CAMPUS.river)<17){ S.terr[i]=WATER; S.elev[i]=0; S.pid[i]=place(my>lerpEdge(CAMPUS.pond,mx)?'Motley Pond on the Charles River':'Charles River'); continue; }
  }
  for(const [n,z,sh] of CAMPUS.zones){ const ids=[]; for(let i=0;i<N;i++){ if(S.terr[i]!==LAND) continue; const [mx,my]=toMap(i); if(inShape(mx,my,sh,4)) ids.push(i); }
    let e=0; for(const i of ids) e+=S.elev[i]; e=ids.length?e/ids.length:0;
    for(const i of ids){ S.zone[i]=z; S.pid[i]=place(n); S.elev[i]=Math.min(e,z===Z_FIELD?.22:1); S.det[i]=0; } }
  for(const [n,z,w,pts] of CAMPUS.roads) for(let i=0;i<N;i++){ if(S.terr[i]!==LAND||S.zone[i]===Z_LOT) continue; const [mx,my]=toMap(i); if(segD(mx,my,pts,16,12.85)<=w/16){ S.zone[i]=z; S.pid[i]=place(n); S.det[i]=0; } }
  S.blds=[];
  for(const [n,k,h,r] of CAMPUS.blds){ const ids=[]; for(let i=0;i<N;i++){ if(S.terr[i]===WATER) continue; const [mx,my]=toMap(i); if(inShape(mx,my,r,3)) ids.push(i); }
    if(!ids.length){ let bi=-1, bd=1e9; for(let i=0;i<N;i++){ const [mx,my]=toMap(i), dd=Math.hypot(mx-(r[0]+r[1])/2,my-(r[2]+r[3])/2); if(dd<bd){ bd=dd; bi=i; } } ids.push(bi); }
    let e=0; for(const i of ids) e+=S.elev[i]; e/=ids.length;
    for(const i of ids){ if(k==='site'){ S.zone[i]=Z_LOT; S.pid[i]=place(n); S.elev[i]=e; continue; }
      S.terr[i]=BUILD; S.bh[i]=h; S.elev[i]=e; S.pid[i]=place(n); S.zone[i]=0; S.det[i]=0; S.blds[i]=k; } }
  S.towers=[]; { const c=[]; for(let i=0;i<N;i++) if(S.terr[i]===BUILD&&S.places[S.pid[i]]==='The Castle') c.push(i);
    const maxY=Math.max(...c.map(i=>(i/COLS)|0)), front=c.filter(i=>((i/COLS)|0)===maxY).sort((a,b)=>a-b); S.towers=[front[0],front[front.length>>1],front[front.length-1]]; }
  // a few bare granite ledges on the wooded hilltop
  for(let i=0;i<N;i++){ const x=i%COLS, y=(i/COLS)|0; if(S.terr[i]===LAND && !S.zone[i] && S.elev[i]>.5 && n1(x+90,y+30)>.72 && R()<.5){ S.terr[i]=ROCK; S.pid[i]=place('Rock ledge'); } }
}
function randomLand(){ for(let k=0;k<500;k++){ const i=R()*N|0; if(S.terr[i]===LAND) return i; } return -1; }

function bfs(src,out){
  out.fill(999); const q=new Int32Array(N); let h=0,t=0;
  for(let i=0;i<N;i++) if(src(i)){ out[i]=0; q[t++]=i; }
  while(h<t){ const i=q[h++], x=i%COLS, y=(i/COLS)|0, d=out[i]+1;
    if(x>0&&out[i-1]>d){out[i-1]=d;q[t++]=i-1;}
    if(x<COLS-1&&out[i+1]>d){out[i+1]=d;q[t++]=i+1;}
    if(y>0&&out[i-COLS]>d){out[i-COLS]=d;q[t++]=i-COLS;}
    if(y<ROWS-1&&out[i+COLS]>d){out[i+COLS]=d;q[t++]=i+COLS;} }
}
function computeDist(){ bfs(i=>S.terr[i]===WATER,S.wdist); bfs(i=>S.terr[i]!==WATER,S.ldist); S.distDirty=false; }

function suitable(p,i){
  const t=S.terr[i];
  if(p.aquatic) return t===WATER && (!p.shallow || S.ldist[i]<=p.shallow);
  if(t!==LAND) return false;
  const z=S.zone[i]; if(z>=Z_ROAD) return false; if(z===Z_FIELD && p.kind!=='grass' && p.kind!=='flower') return false;   // pavement grows nothing; fields are mowed
  if(p.nearWater && S.wdist[i]>4) return false;
  return true;
}
function seedPlants(){
  for(let i=0;i<N;i++){ let r=R();
    for(const p of S.plants){ if(!p.on||!p.start||!suitable(p,i)) continue;
      if(r<p.start){ S.plant[i]=p.idx; S.bio[i]=.35+R()*.6; break; } r-=p.start; } }
  if(S.B.canopy) seedCanopy(S.B.canopy);
  for(let i=0;i<N;i++) if(S.plant[i]>=0&&bigPlant(S.plants[S.plant[i]])) S.wasTree[i]=1;   // remember where the forest was
}
// Closed-canopy stands: patches of old forest where the tree crowns touch. The soil there is
// kept rich by fast leaf-litter recycling, so these patches don't thin out like the scattered trees.
function seedCanopy(n){
  const trees=S.plants.filter(p=>p.kind==='tree'&&p.on); if(!trees.length) return;
  const centers=[];
  for(let t=0;t<400&&centers.length<n;t++){
    const x=4+(R()*(COLS-8)|0), y=3+(R()*(ROWS-6)|0), i=y*COLS+x;
    if(S.terr[i]!==LAND||S.wdist[i]<3) continue;
    if(centers.some(([cx,cy])=>Math.hypot(cx-x,cy-y)<14)) continue;
    centers.push([x,y]); }
  for(const [cx,cy] of centers){
    const rx=3.5+R()*2, ry=2.6+R()*1.4, ph=R()*6;
    for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++) for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){
      if(x<0||y<0||x>=COLS||y>=ROWS) continue;
      const a=Math.atan2(y-cy,x-cx), wob=1+.18*Math.sin(a*3+ph);
      if(Math.hypot((x-cx)/rx,(y-cy)/ry)>wob) continue;
      const i=y*COLS+x; if(S.terr[i]!==LAND) continue;
      S.canopy[i]=1; S.soil[i]=Math.max(S.soil[i],.7);
      if(R()<.88){ const p=trees[R()*trees.length|0]; S.plant[i]=p.idx; S.bio[i]=.7+R()*.3; }
    } }
}
const floating=p=>p.aquatic&&p.kind==='algae'&&!p.shallow;   // phytoplankton and river algae drift in the water instead of rooting
function seedRandom(p,n){
  let k=0; for(let t=0;t<8000&&k<n;t++){ const i=R()*N|0;
    if(!suitable(p,i)) continue; const o=S.plant[i]>=0?S.plants[S.plant[i]]:null;
    if(!o||p.invasive||(R()<.3&&o.kind==='grass'&&p.kind!=='grass')||(o!==p&&floating(o)&&!floating(p))){ S.plant[i]=p.idx; S.bio[i]=.45; k++; } }   // seaweeds and seagrasses can settle under drifting plankton
  return k;
}
function suitableCount(p){ let n=0; for(let i=0;i<N;i++) if(suitable(p,i)) n++; return n; }

// --- environment ------------------------------------------------------------
function envUpdate(){
  const B=S.B; S.day=Math.floor(S.tick/TPD);
  const tod=(S.tick%TPD)/TPD, doy=(S.day%YEAR)+tod, s=Math.floor((S.day%YEAR)/DPS);
  S.season=s; S.tod=tod; S.dayInSeason=(S.day%YEAR)%DPS;
  const curve=Math.max(0,Math.sin((tod-.25)*2*Math.PI));   // 0 at night, 1 at noon
  const light=Math.max(curve, B.nightSun?B.nightSun[s]:0);
  S.sun=clamp(B.sun*B.seasonSun[s]*light,0,1.2);
  S.vis=light*clamp(B.seasonSun[s]*2,.15,1);
  const seas=B.tempAmp*Math.sin(2*Math.PI*(doy-.5*DPS)/YEAR);
  S.greenhouse=(S.co2-420)*.008;                                  // +0.8 °C per +100 ppm CO2 (exaggerated so you can see it)
  S.baseTemp=B.temp+seas+(S.drought>0?3:0)+S.climate+S.greenhouse;
  S.temp=S.baseTemp+curve*4-2;
  S.waterTemp=Math.max(-1.5,B.temp+seas*.5+S.climate*.6+S.greenhouse*.6);
  const h=S.tick%TPD;
  S.raining = S.drought<=0 && (S.storm>0 || (S.rain.len>0 && h>=S.rain.start && h<S.rain.start+S.rain.len));
}
function newDay(){
  for(let i=0;i<N;i++){ if(S.torn[i]>0) S.torn[i]=S.torn[i]>.03?S.torn[i]*.9:0; if(S.mud[i]>0) S.mud[i]=S.mud[i]>.03?S.mud[i]*.85:0; }
  regrowForest(); weatherRock(); updateNests(); seedBankSprout();
  budgetCaps();
  const nd=S.day+1, s=Math.floor((nd%YEAR)/DPS), dIn=(nd%YEAR)%DPS;
  if(nd%YEAR===0){   // end of a sim year: record measured plant growth and burned area for the "model vs reality" check
    S.yrStats.push({anpp:S.annG/Math.max(1,S.landN)*BIO_G, burned:S.burnedYr/Math.max(1,S.landN)});
    if(S.yrStats.length>10) S.yrStats.shift(); S.annG=0; S.burnedYr=0; }
  if(S.drought>0){ S.drought--; if(S.drought===0){ addLog('The drought ends, but the land stays dry for a while.'); S.postDrought=12; } } else if(S.postDrought>0) S.postDrought--;
  if(S.storm>0){ S.storm--; rainSoak(.3); } else S.soak=Math.max(0,(S.soak||0)-.45);   // a storm day soaks the ground; dry days let it drain
  const p=S.B.precip*S.B.seasonPrecip[s]*1.3;
  if(R()<p){ S.rain.start=R()*TPD|0; S.rain.len=4+(R()*10|0); } else S.rain.len=0;
  S.dryDays=(S.rain.len>0||S.storm>0)?0:(S.dryDays||0)+1;
  let pdogs=S.counts.pdog||0;
  for(let i=0;i<N;i++){
    if(S.bones[i]>0){ S.bones[i]=Math.max(0,S.bones[i]-.04); S.soil[i]=Math.min(1,S.soil[i]+.002); }
    if(S.burnt[i]>0) S.burnt[i]=Math.max(0,S.burnt[i]-.05);
    if(S.scar[i]>0) S.scar[i]=S.scar[i]>.02?S.scar[i]*.965:0;   // scorched ground from a burned-down tree slowly recovers
    if(S.terr[i]===BURROW && !pdogs && R()<.05){ S.terr[i]=LAND; S.burrowCount--; }
  }
  // migration
  if(s===2 && dIn===4){ let n=0; for(const a of S.animals) if(a.sp.migrate&&!a.dead){ a.migrating=true; a.state='migrate'; n++; } if(n) addLog('🧭 Migrating animals head south for the winter.'); }
  if(s===0 && dIn===2){ let n=0;
    for(const [id,list] of Object.entries(S.away)){ const sp=S.def[id]; if(!sp) continue;
      for(const a of list){ if(R()<.85){ returnMigrant(a); n++; if(sp.swarm&&R()<.35){ const c=makeAnimal(sp,a.x,a.y,a); c.energy=.6; c.age=sp.mature*TPD; S.animals.push(c); n++; } } }
      S.away[id]=[]; }
    if(n) addLog('🧭 '+n+' migrating animals return for spring.'); }
  const br=typeof BIOREAL!=='undefined'&&BIOREAL[S.key];
  if(br&&br.fri>0){
    S.fireDebt=Math.min((S.fireDebt||0)+S.landN/br.fri/YEAR, S.landN*.35);   // cells "owed" to fire, from the real fire return interval
    if((s===1||s===2) && !S.raining && ((S.dryDays||0)>=2||S.drought>0) && S.fireDebt>Math.max(8,S.landN*.01) && R()<.25){ if(randomFire()) addLog('⚡ Lightning starts a wildfire!'); }
  }
}
function returnMigrant(a){ a.x=a.px=R()*COLS; a.y=a.py=ROWS-.5; a.migrating=false; a.state='wander'; a.energy=.7; a.water=1; a.health=Math.max(.6,a.health); a.dead=false; a.away=false; S.animals.push(a); }

// --- plants, water, decomposition, fire ---------------------------------------
function updateCells(){
  const {terr,moist,wdist,soil,det,poop,carr,mic,plant,rhiz,bio,elev,litter,scar,canopy}=S, plants=S.plants;   // local references: much faster in this hot loop
  const B=S.B, sun=S.sun, T=S.temp, snow=S.raining&&T<0, fall=S.season===2;
  const rainAdd=S.raining?(snow?.004:.014*(.5+B.precip)):0;
  const evap=.0011*(1+Math.max(0,T)/22)*(.4+sun)*(S.drought>0?2.2:1);
  const co2f=clamp(Math.pow(S.co2/420,.35),.4,1.5);
  const pollF=.3+.7*S.poll;
  const mTf=clamp((T+5)/25,.05,1), wTf=clamp((S.waterTemp+5)/25,.05,1);
  let msum=0, mn=0, photo=0, bioSum=0, decomp=0, soilSum=0, trees=0, landG=0;
  for(let i=0;i<N;i++){
    const t=terr[i], isW=t===WATER;
    if(!isW && t!==ROCK && t!==BUILD){
      let m=moist[i]+rainAdd-evap; const wd=wdist[i];
      if(wd<=2) m=Math.max(m,.6); else if(wd<=4) m=Math.max(m,.4);
      moist[i]=m<0?0:m>1?1:m; msum+=moist[i]; mn++; soilSum+=soil[i];
    }
    // decomposition: fungi & bacteria break down carrion, dung and dead plants into soil nutrients (and CO2)
    const food=det[i]+poop[i]+carr[i];
    if(food>.001){
      const tf=isW?wTf:mTf, mf=isW?1:clamp(moist[i]*2,.1,1);
      const d=food*(.0004+(S.micOn?mic[i]*.012:0))*tf*mf;   // without decomposers, dead stuff piles up
      const f=1-d/food; det[i]*=f; poop[i]*=f; carr[i]*=f;
      soil[i]=Math.min(1,soil[i]+d*.35); decomp+=d;
      if(S.micOn) mic[i]+=.012*Math.min(1,food)*(1-mic[i])*tf*mf;
    }
    if(S.micOn){ const m=mic[i]-.0012*mic[i]; mic[i]=m<.04?.04:m; }
    const pi=plant[i];
    if(pi<0){ if(rhiz[i]>=0 && t===LAND && R()<.002){ plant[i]=rhiz[i]; bio[i]=.1; } continue; }
    const p=plants[pi];
    const temp=p.aquatic?S.waterTemp:T-Math.max(0,elev[i]-.45)*22;   // mountains are colder
    const tf=temp<p.minT?0:temp>p.maxT?.15:Math.min(1,(temp-p.minT)/8);
    const wf=p.aquatic?1:Math.min(1,moist[i]/Math.max(.02,p.water));
    const sf=.35+.65*soil[i];
    let b=bio[i];
    const g=p.grow*GROW_T*(p.aquatic?1:S.prod)*tf*wf*sf*sun*2*co2f*(1-litter[i]*.8)*(1-scar[i]*.45)*(1-b);
    b+=g; photo+=g; if(!p.aquatic) landG+=g;
    const lit=b*.0003*(S.B.seedBank&&wf<.25&&(p.kind==='grass'||p.kind==='flower')?.15:1); b-=lit; det[i]+=lit;   // plants constantly shed leaves, stems and roots (dormant desert plants barely do)
    const isT=p.kind==='tree'||p.kind==='pine';
    // big trees pull a lot of nutrients out of the soil; in poor soil they slowly die back
    soil[i]=Math.max(0,soil[i]-g*(isT?.05:.012)-(isT?b*.00004:0));
    if(isT){ trees++; if(canopy[i]) soil[i]=Math.max(soil[i],.4); else if(soil[i]<.12 || (S.treeCount>S.treeCap && soil[i]<.6 && R()<.5)) b-=.0008*GROW_T; }   // too many trees for the nutrients: the weakest die back
    const dryDorm=S.B.seedBank&&(p.kind==='grass'||p.kind==='flower')&&tf>0;   // desert grasses and flowers go dormant in a drought instead of dying
    if(tf===0||wf<.25){ if(dryDorm) b-=.00035*GROW_T; else b-=.0006*GROW_T*(p.kind==='cactus'||p.kind==='pear'?.2:p.kind==='tree'||p.kind==='pine'?.25:1); }
    if(fall && (p.kind==='tree') && !p.evergreen && R()<.03) det[i]+=.01;   // falling leaves
    if(b<.02){ plant[i]=-1; det[i]+=Math.max(0,bio[i])*.6; bio[i]=0; continue; }
    bio[i]=b; bioSum+=b;
    if(b>.5 && R()<p.spread*GROW_T*tf*wf*(p.pollen?pollF:1)) spreadPlant(i,p);
  }
  S.avgMoist=mn?msum/mn:0; S.avgSoil=mn?soilSum/mn:0;
  // How many trees can the land support? Depends on how rich the soil is overall.
  S.treeCount=trees; S.treeCap=Math.round(mn*(S.B.treeFrac||(.02+.13*S.avgSoil)));   // at most ~15% of the land, less in poor soil
  S.annG+=landG; S.flux.photo=photo; S.flux.decomp=decomp; S.flux.presp=bioSum*.00025;
}
const treeRoom=j=>S.canopy[j] || ((S.treeCount||0)<(S.treeCap||1e9) && S.soil[j]>.3);   // gaps in a closed canopy always refill
function spreadPlant(i,p){
  const x=i%COLS, y=(i/COLS)|0, r=(p.kind==='tree'||p.kind==='pine')?2:1;
  const nx=x+((R()*(2*r+1))|0)-r, ny=y+((R()*(2*r+1))|0)-r;
  if(nx<0||ny<0||nx>=COLS||ny>=ROWS) return;
  const j=ny*COLS+nx; if(j===i||!suitable(p,j)) return;
  if((p.kind==='tree'||p.kind==='pine') && (!treeRoom(j)||S.scar[j]>.3)) return;   // not enough nutrients for another tree, or the ground is still scorched
  const o=S.plant[j];
  if(o<0){ S.plant[j]=p.idx; S.bio[j]=.08; return; }
  if(o===p.idx) return;
  const q=S.plants[o], tree=k=>k==='tree'||k==='pine';
  if(p.invasive && !q.invasive && R()<.4){ S.plant[j]=p.idx; S.bio[j]=.1; return; }
  if(floating(q) && p.aquatic && !floating(p) && R()<.15){ S.plant[j]=p.idx; S.bio[j]=.08; return; }   // rooted seaweed and seagrass spread across the bottom under the plankton
  if(tree(p.kind) && (q.kind==='grass'||q.kind==='flower'||(S.canopy[j]&&q.kind==='fern')) && R()<(S.canopy[j]?.3:.04)){ S.plant[j]=p.idx; S.bio[j]=.08; return; }
  if(!tree(p.kind) && !tree(q.kind) && S.bio[j]<.15 && R()<.3){ S.plant[j]=p.idx; S.bio[j]=.08; }   // grazed-down patches open up space
}
const bigPlant=p=>p&&(p.kind==='tree'||p.kind==='pine'||p.kind==='palm');
function burnTime(i){ return bigPlant(S.plant[i]>=0?S.plants[S.plant[i]]:null)?7:4; }   // trees burn longer and hotter than grass
function ignite(i){ if(S.fire[i]||S.flood[i]||S.terr[i]===WATER||S.terr[i]===ROCK||S.terr[i]===BUILD) return; S.fire[i]=burnTime(i); S.fires.push(i); S.fireDebt=(S.fireDebt||0)-1; S.burnedYr=(S.burnedYr||0)+1; }
function randomFire(){ for(let k=0;k<300;k++){ const i=R()*N|0; if(S.plant[i]>=0&&S.terr[i]===LAND){ ignite(i); return true; } } return false; }
// How dry the land is: every day without rain, and especially a drought or its aftermath, makes fires spread faster and farther.
function fireDryness(){ return 1+Math.min(S.dryDays||0,14)*.07+(S.drought>0?.7:0)+(S.postDrought||0)/12*.5; }
const N4=[[1,0],[-1,0],[0,1],[0,-1]], NDIAG=[[1,1],[-1,-1],[1,-1],[-1,1]];
function updateFires(){
  S.flux.fire=0;
  if(!S.fires.length) return;
  const next=[], o2f=S.o2/20.95, dry=fireDryness();
  const dbt=S.fireDebt>0?1:clamp(1+S.fireDebt/(S.landN*.02*dry+1),.15,1);   // once the dry fuel is used up, fires fizzle out (more slowly when the land is dry)
  for(const i of S.fires){
    if(!S.fire[i]) continue;
    S.flux.fire+=.06+S.bio[i]*.1;
    const x=i%COLS, y=(i/COLS)|0, hot=bigPlant(S.plant[i]>=0?S.plants[S.plant[i]]:null)?1.35:1;   // a burning tree throws more heat and embers
    for(const [dx,dy,w] of [...N4.map(d=>[d[0],d[1],1]),...NDIAG.map(d=>[d[0],d[1],.45])]){ const X=x+dx, Y=y+dy; if(X<0||Y<0||X>=COLS||Y>=ROWS) continue; const j=Y*COLS+X;
      if(S.plant[j]>=0 && !S.fire[j] && !S.flood[j] && S.terr[j]===LAND){ const q=S.plants[S.plant[j]];
        const ch=Math.min(.95,.42*w*hot*dry*S.bio[j]*q.flammable*(1-S.moist[j]*.55)*(S.raining?(S.storm>0?.05:.12):1)*o2f*dbt);
        if(R()<ch){ S.fire[j]=burnTime(j); next.push(j); S.fireDebt--; S.burnedYr++; } } }
    if(S.raining && R()<(S.storm>0?.4:.2)){ S.fire[i]=0; S.burnt[i]=Math.max(S.burnt[i],.5); S.moist[i]=1; continue; }   // rain douses the flames (a downpour much faster)
    S.fire[i]--;
    if(S.fire[i]===0){
      const p=S.plant[i]>=0?S.plants[S.plant[i]]:null;
      if(p && p.invasive) S.rhiz[i]=p.idx;
      if(bigPlant(p)){ S.scar[i]=1; S.canopy[i]=0; S.soil[i]=Math.min(1,S.soil[i]+.04); }   // a burned-down tree leaves scorched ground that trees are slow to retake
      else S.soil[i]=Math.min(1,S.soil[i]+.12);                                           // a grass fire returns nutrients as ash
      S.plant[i]=-1; S.bio[i]=0; S.burnt[i]=1; S.det[i]=0;
    } else next.push(i);
  }
  S.fires=next;
}




// --- slow recovery of the land --------------------------------------------------------------------
// Where forest grew before a fire, tornado or flood, seeds from nearby trees slowly sprout again once
// the ground has recovered: about 1 cleared patch in 80 regrows each day, so it takes a year or two.
function regrowForest(){
  if((S.treeCount||0)>=(S.treeCap||1e9)*1.05) return;
  const trees=S.plants.filter(p=>p.on&&bigPlant(p)); if(!trees.length) return;
  for(let i=0;i<N;i++){
    if(!S.wasTree[i]||S.terr[i]!==LAND||S.scar[i]>.3||S.fire[i]||S.flood[i]||R()>.012) continue;
    const pi=S.plant[i]; if(pi>=0){ const q=S.plants[pi]; if(bigPlant(q)||!(q.kind==='grass'||q.kind==='flower'||q.kind==='fern'||q.kind==='shrub')) continue; }
    let p=null; const x=i%COLS, y=(i/COLS)|0;
    for(let k=0;k<10&&!p;k++){ const X=x+((R()*9)|0)-4, Y=y+((R()*9)|0)-4; if(X<0||Y<0||X>=COLS||Y>=ROWS) continue; const j=Y*COLS+X; if(S.plant[j]>=0&&bigPlant(S.plants[S.plant[j]])&&S.plants[S.plant[j]].on) p=S.plants[S.plant[j]]; }   // a parent tree nearby drops the seed
    if(!p){ if(R()<.25) p=trees[R()*trees.length|0]; else continue; }        // or a seed blows in / was waiting in the soil
    if(!suitable(p,i)) continue;
    S.plant[i]=p.idx; S.bio[i]=.1;
  }
}
// Rock weathering (a setting): rain, and especially freezing and thawing, slowly crumble exposed rock
// into gravelly soil over many years. Very rarely, a stone arch finally gives way.
const SET={weather:true};
function weatherRock(){
  if(!SET.weather || S.dryDays>0) return;                                   // only on days with rain
  const frost=Math.abs(S.baseTemp)<4?2.2:1;                                 // water freezing in cracks splits rock faster
  for(let i=0;i<N;i++){ const t=S.terr[i];
    if(t===ROCK){ S.elev[i]=Math.max(.3,S.elev[i]-.0006*frost);
      if(R()<.0004*frost){ S.terr[i]=LAND; S.soil[i]=Math.max(S.soil[i],.12); S.elev[i]=Math.max(.25,S.elev[i]-.08); S.distDirty=true; } }
    else if(t===ARCH && R()<.0004*frost){ S.terr[i]=ROCK; addLog('🪨 After years of rain and frost, a stone arch has collapsed into a pile of rock.'); } }
}

// Desert seed bank: grass and wildflower seeds lie in the soil for years and sprout all across the
// desert after a good rain, so plants (and the animals that eat them) aren't stuck by the only water.
function seedBankSprout(){
  if(!S.B.seedBank || S.dryDays>0) return;
  const ps=S.plants.filter(p=>p.on&&(p.kind==='grass'||p.kind==='flower')&&!p.aquatic); if(!ps.length) return;
  const ch=S.storm>0?.02:.008;
  let n=0; for(let i=0;i<N;i++){ if(S.terr[i]!==LAND||S.plant[i]>=0||S.flood[i]||R()>ch) continue;
    const p=ps[R()*ps.length|0]; if(!suitable(p,i)) continue; S.plant[i]=p.idx; S.bio[i]=.12; n++; }
  if(n>40 && (!S.bloomLog||S.day-S.bloomLog>DPS*2)){ S.bloomLog=S.day; addLog('🌼 After the rain, seeds that waited in the dry soil sprout all across the desert.'); }
}

// --- beaver dams -------------------------------------------------------------------------------------
// Beavers build a wall of sticks and mud straight across a narrow part of the river. Water backs up into
// a pond on the upstream side, and the stretch just downstream runs lower. The Clean up tool removes a dam.
function findDamSite(a){
  const x0=a.x|0, y0=a.y|0, wet=(X,Y)=>X>=0&&Y>=0&&X<COLS&&Y<ROWS&&S.terr[Y*COLS+X]===WATER&&!S.dam[Y*COLS+X];
  for(let k=0;k<60;k++){ const x=x0+((R()*13)|0)-6, y=y0+((R()*13)|0)-6; if(!wet(x,y)) continue;
    for(const [ax,ay] of [[1,0],[0,1]]){                                      // the direction the river runs
      if(!wet(x+ax,y+ay)||!wet(x-ax,y-ay)) continue;
      const px=ay, py=ax, wall=[y*COLS+x]; let ok=true;                       // walk across the river both ways until reaching the banks
      for(const s of [1,-1]){ let n=1; while(wet(x+px*s*n,y+py*s*n)){ wall.push((y+py*s*n)*COLS+(x+px*s*n)); if(++n>3){ ok=false; break; } } if(!ok) break;
        const X=x+px*s*n, Y=y+py*s*n; if(X<0||Y<0||X>=COLS||Y>=ROWS||S.terr[Y*COLS+X]===WATER) ok=false; }
      if(ok && S.dams.every(d=>Math.hypot(d.x-x,d.y-y)>10)) return {x,y,ax,ay,wall}; } }
  return null;
}
function buildDam(site){
  const up=R()<.5?1:-1, d={x:site.x,y:site.y,ax:site.ax*up,ay:site.ay*up,wall:site.wall,low:[],pond:0};
  for(const i of d.wall) S.dam[i]=2;
  const half=Math.ceil(d.wall.length/2)+1;
  for(let s=1;s<=6;s++) for(let p=-half;p<=half;p++){                      // the stretch just downstream runs lower
    const X=d.x-d.ax*s+d.ay*p, Y=d.y-d.ay*s+d.ax*p; if(X<0||Y<0||X>=COLS||Y>=ROWS) continue; const i=Y*COLS+X;
    if(S.terr[i]===WATER&&!S.dam[i]){ S.lowW[i]=1; d.low.push(i); } }
  S.dams.push(d);
  addLog('🦫 Beavers have built a dam of sticks and mud across the river. A pond is filling up behind it.');
}
function growPond(d){   // flood one more low bank cell on the upstream side
  for(let k=0;k<10;k++){ const s=1+((R()*6)|0), p=((R()*9)|0)-4, X=d.x+d.ax*s+d.ay*p, Y=d.y+d.ay*s+d.ax*p;
    if(X<0||Y<0||X>=COLS||Y>=ROWS) continue; const i=Y*COLS+X;
    if(S.terr[i]===LAND && S.wdist[i]===1 && S.elev[i]<.55){
      S.terr[i]=WATER; S.elev[i]=.08; S.dam[i]=1; if(S.plant[i]>=0){ S.det[i]+=S.bio[i]*.6; S.plant[i]=-1; S.bio[i]=0; }
      d.pond++; S.damCount++; S.distDirty=true; return; } }
}
function removeDam(i){
  const k=S.dams.findIndex(d=>d.wall.includes(i)); if(k<0) return false;
  const d=S.dams[k];
  for(const j of d.wall) S.dam[j]=0;
  for(const j of d.low) S.lowW[j]=0;
  const R2=8; for(let y=d.y-R2;y<=d.y+R2;y++) for(let x=d.x-R2;x<=d.x+R2;x++){ if(x<0||y<0||x>=COLS||y>=ROWS) continue; const j=y*COLS+x;
    if(S.dam[j]===1){ S.dam[j]=0; S.terr[j]=LAND; S.elev[j]=.18; S.moist[j]=1; S.mud[j]=1; S.damCount--; } }   // the pond drains, leaving wet mud
  S.dams.splice(k,1); S.distDirty=true;
  addLog('🧽 The beaver dam is pulled apart and the pond drains away. (Beavers may come back and rebuild it.)');
  return true;
}

// --- bird nests ------------------------------------------------------------------------------------
// A few trees hold a small nest. In nesting season a bird of a species that breeds then flies in,
// sits on the nest for a while and leaves a clutch of eggs, which hatch some days later.
function nestTree(i){ return S.plant[i]>=0 && (bigPlant(S.plants[S.plant[i]])||S.plants[S.plant[i]].kind==='cactus') && S.bio[i]>.5; }
function updateNests(){
  S.nests=S.nests.filter(n=>nestTree(n.i));                                // a nest is lost if its tree burns or falls
  const want=3;
  for(let k=0;S.nests.length<want&&k<200;k++){ const i=R()*N|0; if(nestTree(i)&&S.nests.every(n=>Math.hypot(n.i%COLS-i%COLS,((n.i/COLS)|0)-((i/COLS)|0))>8)) S.nests.push({i,eggs:0,hatch:0,sp:null}); }
  const season=Math.floor((S.day%YEAR)/DPS);
  for(const n of S.nests){
    if(n.eggs && S.day>=n.hatch){ n.eggs=0; n.sp=null; continue; }          // the eggs hatch (the chicks are part of the species' normal breeding)
    if(n.coming && !S.animals.some(a=>a.id===n.coming&&!a.dead&&a.state==='nest')) n.coming=0;
    if(n.eggs||n.coming) continue;
    const birds=S.animals.filter(a=>!a.dead&&a.sp.habitat==='air'&&a.weight<3&&!a.sp.swarm&&!/vulture/.test(a.sp.id)&&a.sp.born&&a.sp.born.includes(season)&&a.age>=a.sp.mature*TPD&&a.state!=='dormant');
    if(!birds.length||R()>.25) continue;
    const b=birds[R()*birds.length|0]; b.state='nest'; b.nest=n; b.nestT=0; n.coming=b.id;
  }
}

// --- hibernation: where each kind of animal spends the winter ------------------------------------
// Bears walk to a cave (or dig a den under a tree), snakes and lizards head for rock crevices and caves,
// tortoises use burrows, frogs bury themselves in the mud at the water's edge, and insects and worms
// simply tuck into the soil and leaf litter where they are.
function denStyle(sp){
  if(sp.hibernate) return 'cave';
  if(!sp.ecto) return 'stay';
  const t=sp.model.t;
  if(t==='snake'||t==='lizard') return 'crevice';
  if(t==='tortoise') return 'burrow';
  if(t==='frog'||t==='croc') return 'mud';
  return 'stay';
}
const nearRock=j=>{ const x=j%COLS, y=(j/COLS)|0; for(const [dx,dy] of N4){ const X=x+dx, Y=y+dy; if(X>=0&&Y>=0&&X<COLS&&Y<ROWS&&S.terr[Y*COLS+X]===ROCK) return true; } return false; };
function findDen(a,st){
  const ok=j=>passable(a.sp,j)&&!S.flood[j];
  let i=-1;
  if(st==='cave'){ i=findCell(a,40,j=>S.terr[j]===CAVE&&ok(j)); if(i<0) i=findCell(a,6,j=>isTree(j)&&ok(j)); }          // no cave nearby: a den among tree roots
  else if(st==='crevice') i=findCell(a,14,j=>(S.terr[j]===CAVE||S.terr[j]===BURROW||(S.terr[j]===LAND&&nearRock(j)))&&ok(j));
  else if(st==='burrow') i=findCell(a,10,j=>(S.terr[j]===BURROW||S.terr[j]===CAVE)&&ok(j));
  else if(st==='mud') i=findCell(a,12,j=>S.terr[j]===LAND&&S.wdist[j]<=1&&ok(j));
  return i;
}
// Winter is coming (or here): judged by the season's temperature, not one cold night.
function winterMode(sp,early){ const B=S.baseTemp, m=early?3:0;
  if(sp.hibernate) return B<1+m;
  if(sp.ecto) return B<(sp.cold?-2:4)+m;
  return false; }

// --- ice, tornadoes, floods and the campus fire truck ----------------------------
// Ice: freezing and melting follow "degree-days", the way real lake ice does. Each day below 0 °C
// thickens the ice; each day above melts it. Shallow water by the shore freezes first, open water last.
const iceN=i=>((Math.imul(i,2654435761)>>>0)%1000)/1000;
function frozen(i){ return S.ice>.02 && S.terr[i]===WATER && S.ice*11>=Math.min(S.ldist[i],10)+iceN(i)*1.5; }
function updateIce(){
  const T=S.baseTemp, was=S.ice;
  S.ice=clamp(S.ice+(T<0?-T*.03:-T*.06)/TPD,0,1);
  if(was<.25 && S.ice>=.25 && !S.iceMsg){ S.iceMsg=true; addLog('🧊 The water is freezing over. Animals can walk across the ice; fish keep swimming underneath.'); }
  if(S.ice<.05) S.iceMsg=false;
}

// Tornado: a funnel crosses the map, uprooting trees, flattening smaller plants and throwing animals.
// Animals sheltering underground (in burrows or caves) are safe. Buildings are left standing.
function startTornado(){
  const side=R()*4|0; let x,y,a;
  if(side===0){ x=-1; y=5+R()*(ROWS-10); a=0; } else if(side===1){ x=COLS+1; y=5+R()*(ROWS-10); a=Math.PI; }
  else if(side===2){ x=6+R()*(COLS-12); y=-1; a=Math.PI/2; } else { x=6+R()*(COLS-12); y=ROWS+1; a=-Math.PI/2; }
  a+=(R()-.5)*.8;
  S.tornado={x,y,px:x,py:y,a,r:1.5+R()*.7,trees:0,plants:0,killed:0,t:0};
  addLog('🌪️ A tornado touches down!');
}
function tornadoHit(T){
  const r=T.r;
  for(let y=Math.floor(T.y-r);y<=T.y+r;y++) for(let x=Math.floor(T.x-r);x<=T.x+r;x++){
    if(x<0||y<0||x>=COLS||y>=ROWS || Math.hypot(x+.5-T.x,y+.5-T.y)>r) continue;
    const i=y*COLS+x, t=S.terr[i]; if(t===BUILD||t===WATER||t===ROCK) continue;
    S.torn[i]=1; if(S.fire[i]) S.fire[i]=0;
    const pi=S.plant[i]; if(pi<0) continue;
    const p=S.plants[pi], big=p.kind==='tree'||p.kind==='pine'||p.kind==='palm'||p.kind==='cactus';
    if(R()<(big?.13:.1)){ if(big) T.trees++; else T.plants++; S.det[i]+=S.bio[i]*.6; S.plant[i]=-1; S.bio[i]=0; S.canopy[i]=0; }
    else S.bio[i]*=.85;
  }
  for(const a of S.animals){
    if(a.dead||a.state==='dormant'||a.torT===T.t||a.sp.habitat==='water') continue;
    if(Math.hypot(a.x-T.x,a.y-T.y)>r+.3) continue;
    a.torT=T.t;
    if(a.settled && hides(S.terr[cellOf(a.x,a.y)])) continue;            // safe underground
    if(R()<(a.sp.habitat==='air'?.3:.22)){ kill(a,'caught in a tornado'); if(a.dead) T.killed++; continue; }
    a.health-=.3;                                                       // thrown and hurt, but alive
    for(let k=0;k<8;k++){ const ang=R()*Math.PI*2, d=2+R()*3, nx=clamp(a.x+Math.cos(ang)*d,0,COLS-.01), ny=clamp(a.y+Math.sin(ang)*d,0,ROWS-.01);
      if(passable(a.sp,cellOf(nx,ny))){ a.x=a.px=nx; a.y=a.py=ny; break; } }
    a.settled=false; a.perch=null; a.state='wander';
  }
}
function updateTornado(){
  const T=S.tornado; if(!T) return;
  T.px=T.x; T.py=T.y;
  for(let k=0;k<4;k++){ T.a+=(R()-.5)*.22; T.x+=Math.cos(T.a)*.5; T.y+=Math.sin(T.a)*.5; tornadoHit(T); }
  T.t++;
  if(T.x<-3||T.y<-3||T.x>COLS+3||T.y>ROWS+3||T.t>70){
    addLog(`🌪️ The tornado lifts off. It uprooted ${T.trees} tree${T.trees===1?'':'s'}, flattened ${T.plants} smaller plants and killed ${T.killed} animal${T.killed===1?'':'s'}.`);
    S.tornado=null; S.distDirty=true; }
}

// Flood: rivers rise over about a day, spill onto low ground near the water, then drain over a few days.
// Flooded plants slowly drown, small animals that can't swim may drown (burrows flood first),
// and the receding water leaves wet soil and a layer of nutrient-rich silt.
function floodable(i){ const t=S.terr[i]; return (t===LAND||t===BURROW) && S.wdist[i]>0; }
function startFlood(fromRain){
  if(!S.terr.some(t=>t===WATER)){ if(!fromRain) addLog('There is no river here to flood.'); return; }
  const F=S.floodEv;
  if(F){ if(F.amp>=4){ if(!fromRain) addLog('🌊 The flood is already as high as it can get.'); return; }
    F.amp++; F.scale=Math.min(1,(F.scale||1)+.2); F.t=Math.min(F.t,F.peak); F.len=F.peak+TPD*(3+F.amp);   // more rain on top: the water rises again and stays longer
    addLog(fromRain?`🌊 Still more rain! The flood keeps rising (level ${F.amp}).`:`🌊 More heavy rain! The flood rises even higher (level ${F.amp}).`); return; }
  S.floodEv={t:0,peak:TPD,len:TPD*(fromRain?3:4),cells:0,amp:1,scale:fromRain?.55:1}; S.storm=Math.max(S.storm,1); S.drought=0;
  addLog(fromRain?'🌊 After storm after storm, the ground can\'t soak up any more. The river spills over its banks.':'🌊 Heavy rain upstream: the water rises and spills over its banks!');
}
// Rain soaks into the ground. Storm after storm in a short time fills it up, and the extra water runs off into a flood.
function rainSoak(add){
  S.soak=(S.soak||0)+add;
  if(S.soak>=2.6){ if(!S.floodEv){ startFlood(true); S.soak-=1.4; } else if(S.floodEv.amp<4){ startFlood(true); S.soak-=1.1; } }
}
function updateFlood(){
  const F=S.floodEv; if(!F) return;
  F.t++;
  const L=F.t<F.peak?F.t/F.peak:Math.max(0,1-(F.t-F.peak)/(F.len-F.peak)), sa=Math.sqrt(F.amp); F.L=L;
  if(F.t%2===0||F.t===1){ let n=0;
    for(let i=0;i<N;i++){ if(!floodable(i)) continue;
      const reach=L*8.5*sa*(F.scale||1)*(1-clamp((S.elev[i]-.12-.09*(F.amp-1))*1.5,0,.85));            // low ground near the water floods farthest; higher floods climb higher
      if(S.wdist[i]<=reach){ const d=clamp(1+Math.floor((reach-S.wdist[i])/2.2),1,4);
        if(!S.flood[i] && S.fire[i]) S.fire[i]=0; S.flood[i]=d; n++; }
      else if(S.flood[i]){ S.flood[i]=0; S.mud[i]=1; S.soil[i]=Math.min(1,S.soil[i]+.05); }
    }
    F.cells=Math.max(F.cells,n); }
  for(let i=0;i<N;i++){ const d=S.flood[i]; if(!d) continue; S.moist[i]=1;
    const pi=S.plant[i]; if(pi<0) continue; const p=S.plants[pi]; if(p.aquatic||p.nearWater) continue;
    S.bio[i]-=(bigPlant(p)?.0016:.0075)*(.6+.4*d);                                    // deeper water drowns plants faster
    if(S.bio[i]<=.04){ S.det[i]+=.05; S.plant[i]=-1; S.bio[i]=0; } }
  for(const a of S.animals){
    if(a.dead||a.sp.habitat!=='land'||a.sp.swims||a.sp.immortal) continue;
    const i=cellOf(a.x,a.y), d=S.flood[i]; if(!d) continue;
    const inHole=a.settled && hides(S.terr[i]);
    if(inHole){ a.settled=false; a.state='wander'; }                                    // burrows fill with water first
    const small=a.weight<20;
    if((small||inHole||d>=3) && R()<(inHole?.06:small?.012*d:.006*d)) kill(a,'drowned in a flood');
    else a.health-=.0025*d;
  }
  if(F.t>=F.len){ for(let i=0;i<N;i++) if(S.flood[i]){ S.flood[i]=0; S.mud[i]=1; S.soil[i]=Math.min(1,S.soil[i]+.05); }
    addLog(`🌊 The flood drains away after covering ${F.cells} patches of land, leaving fresh silt behind.`); S.floodEv=null; }
}

// Water level: rivers and ponds drop in a drought (and stay low for a while after) and rise in a flood.
// This only changes how high the water looks; the flood itself is handled above.
function updateWaterLevel(){
  const F=S.floodEv;
  const target=F?(F.L||0)*(.55+.3*F.amp) : S.drought>0?-1 : -(S.postDrought||0)/12*.6-Math.min(S.dryDays||0,14)*.02;
  S.wlev+=(target-S.wlev)*(F?.06:.015);
}

// Campus fire truck: when the Nobles campus is on fire, a truck drives in along the roads and paths,
// sprays every fire within reach, and heads back out once the fire is out.
function truckOK(i){ const t=S.terr[i]; return t!==BUILD && t!==WATER && t!==ROCK; }
function truckEntry(){ let best=-1, bd=1e9;
  for(let i=0;i<N;i++) if(S.zone[i]===Z_ROAD && truckOK(i)){ const x=i%COLS, y=(i/COLS)|0, d=Math.min(x,COLS-1-x,ROWS-1-y,y); if(d<bd){ bd=d; best=i; } }
  if(best<0) for(let i=0;i<N;i++) if(truckOK(i)){ best=i; break; }
  return best; }
function truckPath(from,goal){   // breadth-first search over drivable cells
  const prev=new Int32Array(N).fill(-2); prev[from]=-1; const q=[from];
  for(let h=0;h<q.length;h++){ const i=q[h]; if(goal(i)){ const p=[]; for(let k=i;k!==from;k=prev[k]) p.push(k); return p.reverse(); }
    const x=i%COLS, y=(i/COLS)|0;
    for(const [dx,dy] of N4){ const X=x+dx, Y=y+dy; if(X<0||Y<0||X>=COLS||Y>=ROWS) continue; const j=Y*COLS+X; if(prev[j]!==-2||!truckOK(j)) continue; prev[j]=i; q.push(j); } }
  return null; }
function updateTruck(){
  if(S.B.water!=='campus') return;
  let T=S.truck;
  if(!T){ if(!S.fires.length){ S.truckWait=0; return; }
    if(++S.truckWait<2) return;                                         // a couple of hours for the call and the drive over
    const e=truckEntry(); if(e<0) return;
    T=S.truck={x:e%COLS+.5,y:((e/COLS)|0)+.5,px:0,py:0,path:[],mode:'go',home:e,spray:-1,face:1,put:0};
    T.px=T.x; T.py=T.y; addLog('🚒 A fire truck races onto campus!'); }
  T.px=T.x; T.py=T.y; T.spray=-1;
  const here=cellOf(T.x,T.y);
  if(!S.fires.length && T.mode!=='leave'){ T.mode='leave'; T.path=truckPath(here,i=>i===T.home)||[]; addLog(T.put?`🚒 The fire is out. The fire truck put out ${T.put} burning patch${T.put===1?'':'es'} and heads back to the station.`:'🚒 The fire burned itself out before the fire truck reached it. The truck heads back to the station.'); }
  if(T.mode!=='leave'){ let n=0;                                     // spray every fire within reach of the hose before driving on
    for(const i of S.fires){ if(!S.fire[i]) continue; const d=Math.hypot(i%COLS+.5-T.x,((i/COLS)|0)+.5-T.y);
      if(d<=4 && n<4){ S.fire[i]=0; S.burnt[i]=Math.max(S.burnt[i],.45); S.moist[i]=1; T.spray=i; n++; T.put++;
        const x=i%COLS, y=(i/COLS)|0; for(const [dx,dy] of N4){ const X=x+dx, Y=y+dy; if(X>=0&&Y>=0&&X<COLS&&Y<ROWS) S.moist[Y*COLS+X]=1; } } }   // soak the ground around it too
    if(n){ T.path=[]; return; }
    if(!T.path.length){ let f=-1, fd=1e9;
      for(const i of S.fires){ if(!S.fire[i]) continue; const d=Math.hypot(i%COLS+.5-T.x,((i/COLS)|0)+.5-T.y); if(d<fd){ fd=d; f=i; } }
      if(f<0) return;
      const fx=f%COLS, fy=(f/COLS)|0; T.path=truckPath(here,i=>Math.hypot(i%COLS-fx,((i/COLS)|0)-fy)<=3)||[]; } }
  let mv=2.6;
  while(mv>0 && T.path.length){ const j=T.path[0], tx=j%COLS+.5, ty=((j/COLS)|0)+.5, dx=tx-T.x, dy=ty-T.y, d=Math.hypot(dx,dy);
    if(Math.abs(dx)>.05) T.face=dx>0?1:-1;
    if(d<=mv){ T.x=tx; T.y=ty; mv-=d; T.path.shift(); } else { T.x+=dx/d*mv; T.y+=dy/d*mv; mv=0; } }
  if(T.mode==='leave' && !T.path.length) S.truck=null;
}

// --- animals ----------------------------------------------------------------
const SYL=['ba','be','bo','ka','ki','lo','lu','ma','mi','no','ra','ri','sa','so','ta','te','vi','zu','fen','dar','mo','pip','wix','tor','nel','qua','bri','ju','gus','li','pe','dor'];
function randName(){ const n=2+(R()<.3?1:0); let s=''; for(let k=0;k<n;k++) s+=SYL[R()*SYL.length|0]; return s[0].toUpperCase()+s.slice(1); }
const cellOf=(x,y)=>Math.floor(y)*COLS+Math.floor(x);
const hides=t=>t===CAVE||t===BURROW;
const isTree=i=>{ const pi=S.plant[i]; return pi>=0 && (S.plants[pi].kind==='tree'||S.plants[pi].kind==='pine') && S.bio[i]>.3; };
// Can predator `pred` reach prey `b` where it is right now?
function safeFrom(b,pred){
  const i=cellOf(b.x,b.y), t=S.terr[i], ph=pred.sp.habitat;
  if(hides(t)) return true;                                                     // inside a cave or burrow
  if(b.perch==='tree' && ph!=='air' && pred.sp.climb!=='tree') return true;    // up a tree
  if(b.sp.arboreal && isTree(i) && ph!=='air') return true;                    // a sloth hanging high in a tree is out of reach of ground hunters
  if(t===ROCK && ph!=='air' && pred.sp.climb!=='rock') return true;            // up on the rocks
  return false;
}
const RESTING=new Set(['hide','rest','bask','shade']);
function passable(sp,i){
  const t=S.terr[i], h=sp.habitat;
  if(h==='air') return true;
  if(t===BUILD) return false;
  if(t===ROCK) return h==='land' && (sp.climb==='rock');   // only rock climbers can scramble over rocks
  if(t===WATER) return h==='water'||h==='amph'||!!sp.swims||(frozen(i)&&S.ldist[i]<=2);   // some land animals can swim across rivers, and anyone can cross a frozen river or the ice near shore
  return h!=='water';
}
function randomCellFor(sp){ for(let k=0;k<500;k++){ const i=R()*N|0; if(passable(sp,i)&&S.terr[i]!==ROCK&&!((sp.swims||sp.habitat==='land')&&S.terr[i]===WATER)) return i; } return -1; }

function makeAnimal(sp,x,y,parent){
  const sd=MUTSD[MUT];
  let w,spd,sen,ag,coat,camo,gen=parent?parent.gen+1:0;
  if(parent&&sd>0){ w=parent.weight*(1+randn()*sd); spd=parent.speed*(1+randn()*sd*.8); sen=parent.sense*(1+randn()*sd*.8);
    ag=parent.aggr+randn()*sd; coat=parent.coat+randn()*sd; camo=parent.camo+randn()*sd; }
  else if(parent){ w=parent.weight; spd=parent.speed; sen=parent.sense; ag=parent.aggr; coat=parent.coat; camo=parent.camo; }
  else { w=sp.weight[0]+(sp.weight[1]-sp.weight[0])*R(); spd=sp.speed*(.9+R()*.2); sen=sp.sense*(.9+R()*.2); ag=sp.aggr+randn()*.15; coat=sp.coat0+randn()*.05; camo=sp.camo0+randn()*.05; }
  w=clamp(w,sp.weight[0]*.4,sp.weight[1]*2); spd=clamp(spd,sp.speed*.4,sp.speed*2); sen=clamp(sen,sp.sense*.4,sp.sense*2);
  ag=clamp(ag,0,1); coat=clamp(coat,0,1); camo=clamp(camo,0,1);
  const wr=(w-sp.weight[0])/((sp.weight[1]-sp.weight[0])||1);
  const h=sp.height[0]+(sp.height[1]-sp.height[0])*clamp(wr*.8+R()*.2,0,1.5);
  const avgW=(sp.weight[0]+sp.weight[1])/2;
  // Trade-offs that make evolution matter: bigger, faster, sharper-eyed animals burn more energy,
  // and camouflage costs a little too.
  const meta=sp.meta*Math.pow(w/avgW,.25)*Math.sqrt(spd/sp.speed)*Math.pow(sen/sp.sense,.3)*(1+.12*camo);
  return {id:S.nextId++,sp,x,y,px:x,py:y,hd:R()*6.283,face:R()<.5?-1:1,energy:.7,water:1,health:1,age:0,name:sp.unique?sp.name:randName(),
    fem:R()<.5,n:sp.rep||1,weight:w,height:h,speed:spd,sense:sen,aggr:ag,coat,camo,meta,gen,kids:0,kills:0,cd:0,state:'wander',tgt:null,rt:R()*6|0,born:S.day,dead:false};
}
function spawn(sp,n,adult){
  for(let k=0;k<n;k++){ const i=randomCellFor(sp); if(i<0) return;
    const a=makeAnimal(sp,(i%COLS)+R(),((i/COLS)|0)+R(),null);
    if(adult) a.age=Math.round(sp.swarm?TPD*(sp.mature+R()*Math.max(0,sp.maxAge*.75-sp.mature)):sp.mature*TPD*(1+R())); a.energy=.6+R()*.3;   // swarms start with mixed ages so they don't all die of old age together
    if(sp.eatKg&&sp.preyDiet.size&&!sp.swarm) a.cache=sp.eatKg*(a.n||1)*3;   // hunters arrive with a few days of food in reserve
    S.animals.push(a); }
  delete S.extinct[sp.id];
}
function kill(a,cause){
  if(a.sp.immortal && cause!=='removed by you'){ a.health=1; return; }
  a.dead=true; a.cause=cause; a.diedDay=S.day;
  const i=cellOf(a.x,a.y);
  if(a.weight>.05) S.bones[i]=Math.min(3,S.bones[i]+(a.weight>2?1:.4));
  if(!cause.startsWith('eaten')) S.carr[i]=Math.min(4,S.carr[i]+clamp(.15+Math.log10(a.weight*10+1)*.35,.02,2));
  const key=cause.startsWith('eaten')?'eaten':cause;
  const d=S.deaths[a.sp.id]||(S.deaths[a.sp.id]={}); d[key]=(d[key]||0)+1;
}

// spatial buckets so animals can find each other quickly
const BS=6, BW=Math.ceil(COLS/BS), BH=Math.ceil(ROWS/BS);
const buckets=[]; for(let i=0;i<BW*BH;i++) buckets.push([]);
function rebuildBuckets(){ for(const b of buckets) b.length=0; for(const a of S.animals) if(!a.dead) buckets[((a.y/BS)|0)*BW+((a.x/BS)|0)].push(a); }
function nearest(a,ids,r,prey,onlyHunters){
  let best=null, bd=r*r;
  const x0=Math.max(0,((a.x-r)/BS)|0), x1=Math.min(BW-1,((a.x+r)/BS)|0), y0=Math.max(0,((a.y-r)/BS)|0), y1=Math.min(BH-1,((a.y+r)/BS)|0);
  for(let by=y0;by<=y1;by++) for(let bx=x0;bx<=x1;bx++) for(const b of buckets[by*BW+bx]){
    if(b.dead||b.migrating||!ids.has(b.sp.id)) continue;
    if(prey){
      if(safeFrom(b,a)) continue;
      if(a.sp.habitat!=='air' && !passable(a.sp,cellOf(b.x,b.y)) && !(a.sp.fishes && S.ldist[cellOf(b.x,b.y)]<=1)) continue;   // can't get to it                                            // hiding in a cave or burrow, up a tree or on rocks
      if(effN(b.sp.id)<=b.sp.cap*REFUGE) continue;                // too rare to find (see attack())
      if(a.sp.eatKg && edibleKg(b)<a.sp.eatKg*(a.n||1)*(a.sp.eatsPlants?.25:.02)) continue;   // not worth chasing (optimal foraging): plant-eaters want at least a quarter of a day's food
      if(R()<b.camo*.45) continue;                                           // camouflage: overlooked this time
    }
    const dx=b.x-a.x, dy=b.y-a.y, d=dx*dx+dy*dy;
    if(onlyHunters && !(b.state==='hunt' && (b.tgt===a || d<6))) continue;   // only run from a hunter that's chasing you or very close
    if(d<bd){ bd=d; best=b; } }
  return best;
}
function foodAt(sp,i){   // how much this animal could eat in cell i, and how good it is
  let best=0;
  const pi=S.plant[i];
  if(pi>=0 && sp.plantDiet.has(pi)){ const p=S.plants[pi], avail=S.bio[i]-(sp.defoliate?.02:p.floor); if(avail>.05) best=avail*p.food; }
  for(const k of sp.layerDiet){ const v=S[LAYERS[k].arr][i]; if(v>.02) best=Math.max(best,Math.min(v,1)*LAYERS[k].food); }
  return best;
}
function findFood(a){
  const sp=a.sp, r=Math.min(6,Math.ceil(a.sense)), cx=a.x|0, cy=a.y|0; let best=-1, bs=0;
  for(let dy=-r;dy<=r;dy++){ const y=cy+dy; if(y<0||y>=ROWS) continue;
    for(let dx=-r;dx<=r;dx++){ const x=cx+dx; if(x<0||x>=COLS) continue; const i=y*COLS+x;
      if(!passable(sp,i)||i===a.bad) continue;
      const f=foodAt(sp,i); if(f<=0) continue;
      const sc=f-(Math.abs(dx)+Math.abs(dy))*.03+R()*.02+(sp.climb==='rock'?S.elev[i]*.4+(S.terr[i]===ROCK?.2:0):0);
      if(sc>bs){ bs=sc; best=i; } } }
  return best;
}
function findCell(a,r,test){   // nearest reachable cell within r that passes test(i)
  const cx=a.x|0, cy=a.y|0; let best=-1, bd=1e9;
  for(let dy=-r;dy<=r;dy++){ const y=cy+dy; if(y<0||y>=ROWS) continue;
    for(let dx=-r;dx<=r;dx++){ const x=cx+dx; if(x<0||x>=COLS) continue; const i=y*COLS+x;
      const d=dx*dx+dy*dy; if(d<bd && passable(a.sp,i) && test(i)){ bd=d; best=i; } } }
  return best;
}
function refugeTest(a){
  const sp=a.sp, small=a.weight<40 && (sp.habitat==='land'||sp.habitat==='amph');
  return i=>{ const t=S.terr[i];
    if(small && hides(t)) return true;
    if(sp.climb==='tree' && isTree(i)) return true;
    if(sp.climb==='rock' && t===ROCK) return true;
    return false; };
}
function goRest(a,state,i,ticks){ a.state=state; a.tgt=i; a.restT=ticks; }
const plantFirst=sp=>sp.eatsAnimals&&sp.forages&&sp.plantDiet.size>=.4*(sp.plantDiet.size+sp.preyDiet.size);   // mostly a plant eater
function think(a){
  const sp=a.sp;
  if(a.migrating){ a.state='migrate'; return; }
  const land=sp.habitat==='land'||sp.habitat==='amph', night=S.tod<.22||S.tod>.82;
  if(sp.predators.size){ const p=nearest(a,sp.predators,a.sense*.8,false,true);
    if(p){ // run for cover if there is some close by, otherwise just run
      if(land){ const i=findCell(a,5,refugeTest(a)); if(i>=0){ goRest(a,'hide',i,24); return; } }
      a.state='flee'; a.tgt=p; return; } }
  if(sp.drinks && a.water<(sp.wetFood?.2:.35)){ a.state='drink'; a.tgt=null; return; }   // animals that get water from food only go when really thirsty
  const hungry=a.energy<(sp.eatsAnimals?.5+.4*a.aggr:.88);   // aggressive hunters hunt even when not very hungry
  if(RESTING.has(a.state) && a.restT>0 && a.energy>.3) return;   // stay put until the timer runs out (unless starving or thirsty)
  if(hungry){
    // omnivores that mostly eat plants (bears, hogs) look for plant food first
    if(sp.eatsAnimals && sp.forages && plantFirst(sp)){ const c=findFood(a); if(c>=0){ if(a.state!=='graze'||a.tgt!==c) a.gT=0; a.state='graze'; a.tgt=c; return; } }
    if(sp.eatsAnimals){ const p=nearest(a,sp.preyDiet,a.sense*(sp.habitat==='air'?1:1+Math.max(0,S.elev[cellOf(a.x,a.y)]-.45)*1.5),true);   // you see farther from a hilltop
      if(p){ a.state='hunt'; a.tgt=p; return; } }
    if(sp.forages){ const c=findFood(a); if(c>=0){ a.state='graze'; a.tgt=c; return; } }
  }
  if(land){
    // small prey sleep somewhere safe at night
    if(night && a.energy>.35 && !hungry && [...sp.predators].some(id=>S.counts[id]>0)){ const i=findCell(a,6,refugeTest(a)); if(i>=0){ goRest(a,'rest',i,40); return; } }
    // cold-blooded animals warm up by basking on rocks and high ground in the sun
    if(sp.ecto && S.vis>.4 && S.temp<17 && a.energy>.3){ const i=findCell(a,5,j=>S.terr[j]===ROCK||S.terr[j]===ARCH||S.elev[j]>.62); if(i>=0){ goRest(a,'bask',i,18); return; } }
    // in the heat, rest in the shade of a tree
    if(S.temp>30 && S.vis>.4 && !sp.ecto){ const i=findCell(a,5,isTree); if(i>=0){ goRest(a,'shade',i,14); return; } }
    // predators climb hills to look around
    if(sp.eatsAnimals && R()<.15){ const i=findCell(a,5,j=>S.elev[j]>Math.max(.6,S.elev[cellOf(a.x,a.y)]+.08)); if(i>=0){ goRest(a,'scout',i,0); return; } }
  }
  a.state='wander'; a.tgt=null;
}
function eatAt(a,i){
  const sp=a.sp, pi=S.plant[i];
  if(pi>=0 && sp.plantDiet.has(pi)){
    const p=S.plants[pi], floor=sp.defoliate?0:p.floor, take=Math.min(sp.bite,S.bio[i]-floor);
    if(take>.005){
      S.bio[i]-=take; a.energy=Math.min(1,a.energy+take*p.food*sp.eff);
      if(S.bio[i]<.02){ S.plant[i]=-1; S.det[i]+=.2; S.bio[i]=0; }
      // seed dispersal: some seeds get carried off and planted
      if(sp.disperser && (p.kind==='berry'||p.kind==='tree'||p.kind==='pine'||p.kind==='pear'||p.kind==='flower'||p.kind==='grass') && R()<.03) disperse(i,p);
      if(R()<.004) S.poop[i]=Math.min(3,S.poop[i]+.4);
      if(a.energy>=.97) a.state='wander';
      return true;
    }
  }
  for(const k of sp.layerDiet){ const arr=S[LAYERS[k].arr]; if(arr[i]>.02){ const take=Math.min(sp.bite*1.5,arr[i]); arr[i]-=take;
      a.energy=Math.min(1,a.energy+take*LAYERS[k].food*sp.eff); S.flux.decomp+=take*.3; S.soil[i]=Math.min(1,S.soil[i]+take*.1);
      if(a.energy>=.97) a.state='wander'; return true; } }
  a.state='wander'; a.rt=0; return false;
}
function disperse(i,p){
  const x=i%COLS, y=(i/COLS)|0, nx=clamp(x+((R()*11)|0)-5,0,COLS-1), ny=clamp(y+((R()*11)|0)-5,0,ROWS-1), j=ny*COLS+nx;
  if((p.kind==='tree'||p.kind==='pine') && !treeRoom(j)) return;
  if(suitable(p,j) && (S.plant[j]<0 || (S.plants[S.plant[j]].kind==='grass' && p.kind!=='grass' && S.bio[j]<.4))){ S.plant[j]=p.idx; S.bio[j]=.08; }
}
function attack(a,p){
  const sp=a.sp, ratio=Math.log(a.weight/p.weight)/3;
  let ch=.3+.35*a.aggr-.15*p.aggr+.12*clamp(ratio,-1,1); if(p.state==='flee') ch-=.05; ch=clamp(ch,.05,.9);
  // Prey refuge ("Type III" response): the rarer a prey species gets, the harder the survivors are to find and catch.
  // This keeps predators from eating their prey to extinction. Try setting REFUGE to 0 and see what happens!
  const n=effN(p.sp.id); ch*=clamp((n-p.sp.cap*REFUGE)/(p.sp.cap*.25),0,1);
  a.energy-=.004; a.rt=2;
  if(R()<ch){
    // From a group (herd, school, swarm) the hunter only takes as many animals as it can eat or carry off.
    const need1=sp.eatKg*(a.n||1);   // a group of hunters (a pod of seals, a school of fish) needs food for every member
    const want=(1-a.energy)/(a.meta*TPD)*need1 + Math.max(0,need1*4-(a.cache||0)), each=meatEach(p);
    const k=Math.max(1,Math.ceil(want/each));
    if(k<(p.n||1)){ p.n-=k; p.state='flee'; p.tgt=a; p.rt=6; const dd=S.deaths[p.sp.id]||(S.deaths[p.sp.id]={}); dd.eaten=(dd.eaten||0)+1;
      const meat=k*each, perDay=a.meta*TPD, need=(1-a.energy)/perDay*need1, ate=Math.min(meat,need);
      a.energy=Math.min(1,a.energy+ate/need1*perDay); a.cache=(a.cache||0)+meat-ate; a.kills++; a.state='wander'; a.tgt=null;
      const ks=S.kstat[sp.id]||(S.kstat[sp.id]={kg:0,ate:0,n:0,days:0,by:{}}); ks.kg+=meat/(a.n||1); ks.ate+=ate/(a.n||1); ks.n+=k; ks.by[p.sp.id]=(ks.by[p.sp.id]||0)+k;
      return; }
    kill(p,'eaten by '+a.name+' the '+sp.name.toLowerCase());
    // A kill feeds the hunter for (kg of meat) / (kg it really needs per day) days. Whatever it can't eat is left for scavengers.
    const meat=edibleKg(p), perDay=a.meta*TPD, need=(1-a.energy)/perDay*need1, ate=Math.min(meat,need);
    a.energy=Math.min(1,a.energy+ate/need1*perDay); a.kills++; a.state='wander'; a.tgt=null;
    let left=meat-ate; const keep=Math.min(left*.5,need1*4-(a.cache||0));   // about half the leftovers are lost to scavengers (ravens, vultures, eagles) if(keep>0){ a.cache=(a.cache||0)+keep; left-=keep; }   // saves up to ~4 days of food to come back to
    if(left>.3) S.carr[cellOf(p.x,p.y)]+=clamp(Math.log10(left*10+1)*.25,0,1.5);
    const ks=S.kstat[sp.id]||(S.kstat[sp.id]={kg:0,ate:0,n:0,days:0,by:{}}); ks.kg+=meat/(a.n||1); ks.ate+=ate/(a.n||1); ks.n+=(p.n||1); ks.by[p.sp.id]=(ks.by[p.sp.id]||0)+(p.n||1);
  } else {
    if(p.aggr>.55 && R()<p.aggr*.4) a.health-=.08*clamp(p.weight/a.weight,.2,2);   // feisty prey fights back
    p.state='flee'; p.tgt=a; p.rt=6;
  }
}
function tryDrink(a){
  if(!a.sp.drinks) return false;
  if(S.wdist[cellOf(a.x,a.y)]<=1){ a.water=1; if(a.state==='drink'){ a.state='wander'; a.rt=0; a.leaveT=TPD*.7; } return true; }   // after a good drink, head back out
  return false;
}
function waterDir(a){
  const x=a.x|0, y=a.y|0, i=y*COLS+x; let best=null, bd=S.wdist[i];
  if(bd>=999) return null;
  for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const X=x+dx, Y=y+dy; if((!dx&&!dy)||X<0||Y<0||X>=COLS||Y>=ROWS) continue;
    const j=Y*COLS+X; if(S.wdist[j]<bd && passable(a.sp,j)){ bd=S.wdist[j]; best=[X+.5-a.x,Y+.5-a.y]; } }
  return best;
}
function moveBy(a,dx,dy,spd){
  const d=Math.hypot(dx,dy); if(d<1e-6) return; dx/=d; dy/=d;
  const ci=cellOf(a.x,a.y), sp=a.sp;
  if(sp.habitat==='land'||sp.habitat==='amph'){ const e=S.elev[ci]; if(e>.6) spd*=Math.max(.35,1-(e-.6)*1.3); }
  if(sp.swims && !sp.walkOnWater && S.terr[ci]===WATER) spd*=.5;   // swimming is slow  // climbing is slow
  const nx=clamp(a.x+dx*spd,0,COLS-.001), ny=clamp(a.y+dy*spd,0,ROWS-.001);
  const diag=Math.floor(nx)!==Math.floor(a.x)&&Math.floor(ny)!==Math.floor(a.y);
  if(!passable(sp,ci) || (passable(sp,cellOf(nx,ny)) && (!diag || (passable(sp,cellOf(nx,a.y))&&passable(sp,cellOf(a.x,ny)))))){ a.x=nx; a.y=ny; }
  else if(passable(sp,cellOf(nx,a.y))) a.x=nx;
  else if(passable(sp,cellOf(a.x,ny))) a.y=ny;
  else a.hd=R()*6.283;
  if(Math.abs(dx)>.15) a.face=dx<0?-1:1;
  if(a.state!=='wander') a.hd=Math.atan2(dy,dx);
  if(a.x<=0||a.x>=COLS-.01) a.hd=Math.PI-a.hd;
  if(a.y<=0||a.y>=ROWS-.01) a.hd=-a.hd;
}
function act(a){
  const sp=a.sp; let dx=0, dy=0, spd=a.speed;
  if(!RESTING.has(a.state)){ a.settled=false; a.perch=null; }
  if(a.state!=='hunt') a.huntT=0;
  if(a.state==='migrate'){
    a.y+=Math.max(.3,spd)*1.2; a.x+=(R()-.5)*.3; a.x=clamp(a.x,0,COLS-.001);
    if(a.y>=ROWS-.05){ a.away=true; a.dead=true; (S.away[sp.id]=S.away[sp.id]||[]).push(a); }
    else a.y=Math.min(a.y,ROWS-.001);
    return;
  }
  if(a.state==='flee'){ const p=a.tgt; if(!p||p.dead) a.state='wander'; else { dx=a.x-p.x; dy=a.y-p.y; spd*=1.1; } }
  else if(a.state==='hunt'){ const p=a.tgt;
    if(!p||p.dead||safeFrom(p,a)){ a.state='wander'; a.rt=0; }
    else { dx=p.x-a.x; dy=p.y-a.y; const d=Math.hypot(dx,dy), reach=passable(sp,cellOf(p.x,p.y))?.9:1.5;   // fishing from the shore reaches a bit farther
      if(d<reach){ attack(a,p); return; }
      if(++a.huntT>40){ a.state='wander'; a.tgt=null; a.rt=8; a.huntT=0; }   // this chase is going nowhere
      spd=Math.min(spd*1.25,d); } }
  else if(a.state==='graze'){ const i=a.tgt, tx=(i%COLS)+.5, ty=((i/COLS)|0)+.5; dx=tx-a.x; dy=ty-a.y; const d=Math.hypot(dx,dy);
    if(d<.45){ a.gT=0; eatAt(a,i); return; }
    if(++a.gT>36){ a.bad=i; a.gT=0; a.state='wander'; a.rt=0; return; }   // can't get there (river or cliff in the way): try somewhere else
    spd=Math.min(spd,d); }
  else if(a.state==='nest'){ const n=a.nest; if(!n||!nestTree(n.i)){ a.state='wander'; a.nest=null; if(n) n.coming=0; return; }
    const tx=(n.i%COLS)+.62, ty=((n.i/COLS)|0)+.5; dx=tx-a.x; dy=ty-a.y; const d=Math.hypot(dx,dy);
    if(d<.25){ a.x=tx; a.y=ty; a.atNest=true; a.settled=true; a.perch='nest';
      if(++a.nestT>TPD*.45){ n.eggs=2+(R()*3|0); n.hatch=S.day+3; n.sp=sp.id; n.coming=0; a.state='wander'; a.atNest=false; a.nest=null; a.settled=false; a.perch=null; a.rt=0;   // eggs laid: off she goes
        if(!S.nestLog||S.day-S.nestLog>DPS){ S.nestLog=S.day; addLog(`🪺 A ${sp.name.toLowerCase()} has laid ${n.eggs} eggs in a nest.`); } }
      return; }
    spd=Math.min(spd,d); }
  else if(a.state==='den'){ const i=a.denTgt, tx=(i%COLS)+.5, ty=((i/COLS)|0)+.5; dx=tx-a.x; dy=ty-a.y; const d=Math.hypot(dx,dy);
    if(d<.35||++a.denT>TPD*3){ if(d<.35){ a.x=tx; a.y=ty; } a.denned=true; a.settled=true; a.state='dormant'; return; }   // arrived (or gave up and dug in on the way)
    spd=Math.min(spd*(sp.ecto?.6:.85),d); }
  else if(a.state==='drink'){ if(tryDrink(a)) return; const g=waterDir(a); if(!g) a.state='wander'; else { dx=g[0]; dy=g[1]; } }
  else if(RESTING.has(a.state)||a.state==='scout'){
    const i=a.tgt, tx=(i%COLS)+.5, ty=((i/COLS)|0)+.5; dx=tx-a.x; dy=ty-a.y; const d=Math.hypot(dx,dy);
    if(d<.4){
      if(a.state==='scout'){ a.state='wander'; a.rt=0; return; }
      a.settled=true; a.perch=(a.sp.climb==='tree'&&isTree(i))?'tree':null;
      if(--a.restT<=0 || (a.state==='rest' && !(S.tod<.25||S.tod>.8))){ a.state='wander'; a.settled=false; a.perch=null; a.rt=0; }
      return; }
    a.settled=false; a.perch=null;
    if(--a.restT<-12){ a.state='wander'; a.rt=0; }   // couldn't get there: give up
    if(a.state==='hide') spd*=1.2; else spd=Math.min(spd*.8,d);
  }
  if(a.state==='wander'){
    a.settled=false; a.perch=null;
    a.hd+=(R()-.5)*.7; dx=Math.cos(a.hd); dy=Math.sin(a.hd); spd*=.55;
    if(sp.arboreal){   // tree dwellers stay in the branches and only rarely climb down to cross open ground
      const here=cellOf(a.x,a.y);
      if(isTree(here)){ const nx=clamp(a.x+dx*.9,0,COLS-.01), ny=clamp(a.y+dy*.9,0,ROWS-.01);
        if(!isTree(cellOf(nx,ny)) && R()<.97){ const opts=[]; for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){ const X=(a.x|0)+ox, Y=(a.y|0)+oy; if(X>=0&&Y>=0&&X<COLS&&Y<ROWS&&isTree(Y*COLS+X)) opts.push([ox,oy]); }
          if(opts.length){ const [ox,oy]=opts[R()*opts.length|0]; a.hd=Math.atan2(oy,ox); dx=Math.cos(a.hd); dy=Math.sin(a.hd); } else { dx=0; dy=0; } } }
      else if(R()<.3){ const t=findCell(a,5,isTree); if(t>=0){ a.hd=Math.atan2(((t/COLS)|0)+.5-a.y,(t%COLS)+.5-a.x); dx=Math.cos(a.hd); dy=Math.sin(a.hd); } }
    }
    if(sp.engineer==='dam' && S.dams.length && R()<.25){ let best=null, bd=1e9; for(const d of S.dams){ const dd=Math.hypot(d.x-a.x,d.y-a.y); if(dd<bd){ bd=dd; best=d; } }   // beavers live in their own pond
      if(best && bd>7){ a.hd=Math.atan2(best.y+.5-a.y,best.x+.5-a.x); dx=Math.cos(a.hd); dy=Math.sin(a.hd); } }
    if(a.leaveT>0){ a.leaveT--; const g=waterDir(a), w=S.wdist[cellOf(a.x,a.y)];               // don't hang around the waterhole once it's had its drink
      if(g && w<6 && R()<.6){ a.hd=Math.atan2(-g[1],-g[0])+(R()-.5)*.8; dx=Math.cos(a.hd); dy=Math.sin(a.hd); } }
    if(sp.forages && a.energy<.95){ const i=cellOf(a.x,a.y); if(foodAt(sp,i)>.05 && eatAt(a,i)) return; }
    if(sp.drinks && a.water<.7 && !a.leaveT) tryDrink(a);
  }
  moveBy(a,dx,dy,spd);
}
function engineer(a){
  const sp=a.sp, x=a.x|0, y=a.y|0;
  if(sp.engineer==='dam'){
    const n=S.counts[sp.id]||0;
    let d=S.dams.find(d=>Math.hypot(d.x-a.x,d.y-a.y)<14);
    if(!d && S.dams.length<Math.max(1,Math.round(n/6))){ const site=findDamSite(a); if(site){ buildDam(site); return; } }
    if(d && S.damCount<n*18 && d.pond<40){ growPond(d); growPond(d); }
  } else if(sp.engineer==='burrow'){
    const i=y*COLS+x;
    if(S.terr[i]===LAND && S.burrowCount<(S.counts[sp.id]||0)*1.3 && (S.plant[i]<0||S.plants[S.plant[i]].kind==='grass')){
      S.terr[i]=BURROW; S.plant[i]=-1; S.bio[i]=0; S.soil[i]=Math.min(1,S.soil[i]+.2); S.burrowCount++;
      for(const [dx,dy] of N4){ const X=x+dx,Y=y+dy; if(X>=0&&Y>=0&&X<COLS&&Y<ROWS){ const j=Y*COLS+X; S.soil[j]=Math.min(1,S.soil[j]+.06); } } }
  }
}
function updateAnimals(){
  rebuildBuckets();
  const T=S.temp, counts={}, born=[];
  for(const sp of S.species) counts[sp.id]=0;
  for(const a of S.animals) if(!a.dead) counts[a.sp.id]++;
  let resp=0;
  const lowO2=S.o2<18?(18-S.o2)*.003:0;
  for(const a of S.animals){
    if(a.dead) continue;
    const sp=a.sp; a.px=a.x; a.py=a.y; a.age++;
    const i=cellOf(a.x,a.y);
    // temperature: a thick coat (cold tolerance) helps in the cold but costs energy and water in the heat
    let tm=1;
    const dormant=(sp.ecto && T<(sp.cold?-2:4)) || (sp.hibernate && S.baseTemp<1) || (sp.diapause && S.baseTemp<-4) || !!a.denned;   // a denned animal sleeps on its reserves   // insects, worms and reptiles wait out the cold; bears hibernate
    if(dormant) tm=.08*40/YEAR;   // a longer winter is survived on the same reserves
    else if(sp.habitat==='water' && !sp.cold) tm=clamp(S.waterTemp/15,.3,1);  // fish slow down in cold water
    else { if(T<5) tm+=(5-T)/25*(1-a.coat)*1.3; if(T>26) tm+=(T-26)/18*a.coat; if(T<0) tm*=.8; }
    if(a.settled) tm*=a.state==='bask'?.45:.6;                                 // resting saves energy (basking in the sun even more)
    const used=a.meta*tm*(a.state==='flee'||a.state==='hunt'?1.25:1);
    a.energy-=used; resp+=used*sp.bite*16;
    if(sp.drinks) a.water-=(dormant?.05:1)*sp.thirst*(1-sp.wetFood)*(1+Math.max(0,T-22)/18*(.5+a.coat)*(a.settled&&a.state==='shade'?.3:1))*(S.drought>0?1.5:1);
    if(a.energy<=0){ a.energy=0; a.health-=.012; }
    if(a.water<=0){ a.water=0; a.health-=.015; }
    if(S.litter[i]>0) a.health-=.004*S.litter[i];
    if(S.fire[i]>0) a.health-=.3;
    if(lowO2) a.health-=lowO2;
    if(a.energy>.3 && a.water>.3 && a.health<1 && !lowO2) a.health=Math.min(1,a.health+.004);
    const old=a.age>sp.maxAge*TPD; if(old) a.health-=.003;
    if(sp.immortal){ a.health=1; a.water=Math.max(a.water,.5); a.energy=Math.max(a.energy,.02); }   // George never dies
    if(a.health<=0){
      kill(a, S.fire[i]>0?'caught in a wildfire': S.flood[i]?'drowned in a flood': lowO2?'not enough oxygen': a.water<=0?'died of thirst': a.energy<=0?'starved': S.litter[i]>.2?'harmed by litter': old?'old age':'injuries');
      continue;
    }
    if(a.weight>.05 && R()<.003) S.poop[i]=Math.min(3,S.poop[i]+.5);
    const st=denStyle(sp);
    if(st!=='stay' && sp.habitat!=='water' && sp.habitat!=='air' && winterMode(sp,true) && (a.denned||a.state==='den'||S.season>=2)){     // getting ready for winter: head to a den
      if(!a.denned){
        if(a.state!=='den'){ const t=findDen(a,st);
          if(t<0){ if(dormant){ a.denned=true; a.settled=true; } }                         // nowhere better nearby: dig in right here
          else { a.state='den'; a.denTgt=t; a.denT=0; a.settled=false; a.perch=null;
            if(!S.denLog[sp.id]||S.day-S.denLog[sp.id]>DPS*2){ S.denLog[sp.id]=S.day; addLog(`💤 ${sp.name}s are heading to ${st==='cave'?'caves and dens':st==='crevice'?'rock crevices and caves':st==='burrow'?'burrows':'the muddy banks'} for the winter.`); } } }
        if(a.state==='den' && !a.denned){ act(a); continue; } }
      if(a.denned){ a.state='dormant'; a.settled=true; continue; }                          // snug in the den until spring
    }
    else if(a.denned){ a.denned=false; a.settled=false; a.state='wander'; a.rt=0;              // spring: wake up and come out
      if(!S.wakeLog[sp.id]||S.day-S.wakeLog[sp.id]>DPS*2){ S.wakeLog[sp.id]=S.day; addLog(`☀️ ${sp.name}s wake up and come out of hibernation.`); } }
    if(dormant){ a.state='dormant'; a.settled=true; continue; }
    if(a.state==='dormant'){ a.rt=0; a.settled=false; }
    if(a.state==='nest'){ act(a); continue; }                                   // a bird on its way to (or sitting on) a nest
    if(--a.rt<=0){ a.rt=4+(R()*4|0); think(a); }
    act(a);
    if(a.dead) continue;   // flew off to migrate
    if(a.cache>0){ a.cache*=1-.15/TPD; if(a.energy<.6){ const perDay=a.meta*TPD, need1=sp.eatKg*(a.n||1), take=Math.min(a.cache,(1-a.energy)/perDay*need1); a.cache-=take; a.energy+=take/need1*perDay; const ks=S.kstat[sp.id]; if(ks) ks.ate+=take/(a.n||1); if(a.state==='hunt'){ a.state='wander'; a.tgt=null; } } if(a.cache<.01) a.cache=0; }
    if(sp.engineer && a.energy>.4 && R()<(sp.engineer==='dam'&&S.dams.length?.012:.003)) engineer(a);
    // reproduction (simplified: no mates needed)
    if(a.cd>0) a.cd--;
    else if(!sp.noBreed && !a.migrating && a.age>sp.mature*TPD && a.energy>(sp.swarm?.72:.65) && a.health>.6 && (!sp.drinks||a.water>.4) && (sp.swarm||(a.fem&&sp.born.includes(S.season)))){
      const seasonF=sp.swarm&&(T<2 && a.coat<.6 && sp.habitat!=='water')?.15:1;
      // crowding slows breeding (real deer do this too: see msu_deer in data.js)
      const crowd=effN(sp.id)/sp.cap;
      if(R()<(sp.swarm?.03*(1-crowd):.02*(1-crowd*crowd))*seasonF){
        const gf=(a.n||1)/(sp.rep||1), m=(sp.swarm?1+R()*sp.litter:sp.litter)*gf;   // a smaller group has fewer young
        const k=gf>=1?(sp.swarm?m|0:litterDraw(m)):Math.floor(m)+(R()<m%1?1:0);
        if(k<1){ a.cd=Math.round((sp.swarm?sp.mature*.5:sp.gap)*TPD); continue; }
        for(let j=0;j<k;j++){
          const c=makeAnimal(sp,clamp(a.x+(R()-.5),0,COLS-.001),clamp(a.y+(R()-.5),0,ROWS-.001),a);
          if(!passable(sp,cellOf(c.x,c.y))){ c.x=c.px=a.x; c.y=c.py=a.y; }
          c.energy=.55; born.push(c);
        }
        counts[sp.id]+=k; a.kids+=k;
        if(sp.swarm){ a.energy-=.08+.07*k; a.cd=Math.round(sp.mature*TPD*.5); }
        else { a.energy-=clamp(.1+.03*k,.1,.35); a.cd=Math.round(sp.gap*TPD); }
      }
    }
  }
  const alive=S.animals.filter(a=>!a.dead); for(const c of born) alive.push(c);
  S.animals=alive;
  for(const sp of S.species) counts[sp.id]=0;
  for(const a of alive) counts[a.sp.id]++;
  S.counts=counts; S.flux.resp=resp;
  const eff={}; for(const a of alive) eff[a.sp.id]=(eff[a.sp.id]||0)+(a.n||1)/(a.sp.rep||1); S.eff=eff;
  for(const sp of S.species) if(sp.preyDiet.size && counts[sp.id]){ const ks=S.kstat[sp.id]||(S.kstat[sp.id]={kg:0,ate:0,n:0,days:0,by:{}}); ks.days+=counts[sp.id]/TPD; }
  let pol=0; for(const sp of S.species) if(sp.pollinator) pol+=counts[sp.id];
  S.poll=clamp(pol/(15*AREA*1.15),0,1);
}
// --- the air: plants take in CO2 and give off O2; animals, decomposers, fires do the opposite
const AIRK=.3;
function updateAir(){
  const f=S.flux, net=(f.resp+f.decomp+f.presp+f.fire*3)-f.photo;
  const d=net*AIRK;
  S.co2+=d; S.o2-=d*.001;
  if(!S.sealed){ S.co2+=(420-S.co2)*.01; S.o2+=(20.95-S.o2)*.01; }   // air mixes with the rest of the planet
  S.co2=clamp(S.co2,150,6000); S.o2=clamp(S.o2,8,25);
}

// --- bookkeeping ------------------------------------------------------------
const TRAITS=[['w','Size'],['s','Speed'],['v','Vision'],['a','Aggression'],['c','Cold tolerance'],['m','Camouflage']];
function sample(){
  const pc={}; for(const p of S.plants) pc[p.id]=0;
  for(let i=0;i<N;i++) if(S.plant[i]>=0) pc[S.plants[S.plant[i]].id]++;
  S.pcounts=pc;
  const c={}; for(const sp of S.species) c[sp.id]=S.counts[sp.id]||0;
  for(const [id,n] of Object.entries({...c,...pc})){
    const away=(S.away[id]||[]).length;
    if(n>0){ S.everAlive[id]=true; }
    else if(!away && S.everAlive[id] && S.extinct[id]===undefined){ S.extinct[id]=S.day; addLog('💀 '+S.def[id].name+' died out in this ecosystem.'); }
  }
  let mic=0; if(S.micOn){ for(let i=0;i<N;i++) mic+=S.mic[i]; mic/=N; }
  const e={d:S.tick/TPD,c,p:pc,co2:S.co2,o2:S.o2,mic};
  S.history.push(e); if(S.history.length>300) S.history.shift();                    // recent: 4 points a day for the last 75 days
  S.hcnt=(S.hcnt||0)+1; S.hstep=S.hstep||1; S.histAll=S.histAll||[];                // all time: thinned out as it grows, so it never gets too big
  if(S.hcnt%S.hstep===0){ S.histAll.push(e); if(S.histAll.length>600){ S.histAll=S.histAll.filter((_,k)=>k%2===0); S.hstep*=2; } }
  // average traits per species (for the Evolution graph)
  const acc={};
  for(const a of S.animals){ const t=acc[a.sp.id]||(acc[a.sp.id]={n:0,w:0,s:0,v:0,a:0,c:0,m:0}); const sp=a.sp;
    t.n++; t.w+=a.weight/((sp.weight[0]+sp.weight[1])/2); t.s+=a.speed/sp.speed; t.v+=a.sense/sp.sense; t.a+=a.aggr; t.c+=a.coat; t.m+=a.camo; }
  for(const [id,t] of Object.entries(acc)){ const e={d:S.tick/TPD,n:t.n}; for(const [k] of TRAITS) e[k]=t[k]/t.n;
    if(!S.base[id]) S.base[id]=e;
    const h=S.thist[id]||(S.thist[id]=[]); h.push(e); if(h.length>600) h.shift(); }
}
function step(){
  if(S.distDirty) computeDist();
  if(S.tick>0 && S.tick%TPD===0) newDay();
  envUpdate();
  updateCells();
  updateFires();
  updateIce(); updateTornado(); updateFlood(); updateTruck(); updateWaterLevel();
  updateAnimals();
  updateAir();
  S.tick++;
  if(S.tick%6===0) sample();
}

// --- player actions -----------------------------------------------------------
function addSpecies(id){
  const d=S.def[id];
  if(d.type==='animal' && d.unique && S.animals.some(a=>!a.dead&&a.sp===d)) return;   // only one George
  if(d.type==='animal'){ budgetCaps(q=>q===d||(S.counts[q.id]||0)>0); spawn(d,d.start,true); d.on=true; }
  else if(d.type==='plant'){ const n=Math.max(15,Math.round(suitableCount(d)*Math.max(d.start,.04)*.7)); seedRandom(d,n); d.on=true; delete S.extinct[id]; }
  else { S.micOn=true; for(let i=0;i<N;i++) S.mic[i]=Math.max(S.mic[i],.15); }
  addLog('Added '+d.name.toLowerCase()+'.');
  recount();
}
function recount(){ const c={}; for(const sp of S.species) c[sp.id]=0; for(const a of S.animals) if(!a.dead) c[a.sp.id]++; S.counts=c; }
function introduce(def){
  if(def.plant){ const p=normPlant(def); S.plants.push(p); indexDefs(); seedRandom(p,def.seedN||25); }
  else { const sp=normAnimal(def,S.B); S.species.push(sp); indexDefs(); budgetCaps(q=>q===sp||(S.counts[q.id]||0)>0); spawn(sp,sp.start,true); }
  S.introduced[def.id]=S.day;
  addLog('⚠️ '+def.name+' (invasive) introduced.');
}
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=R()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }
function removeSome(id,frac){
  const d=S.def[id];
  if(d.type==='microbe'){ S.micOn=false; S.mic.fill(0); return 1; }
  if(d.type==='plant'){
    const cells=[]; for(let i=0;i<N;i++) if(S.plant[i]===d.idx) cells.push(i);
    shuffle(cells); const k=Math.ceil(cells.length*frac);
    for(let j=0;j<k;j++){ const i=cells[j]; S.plant[i]=-1; S.det[i]+=S.bio[i]*.5; S.bio[i]=0; if(d.invasive && R()<.6) S.rhiz[i]=d.idx; }
    if(d.invasive) for(let i=0;i<N;i++) if(S.rhiz[i]===d.idx && R()<.25) S.rhiz[i]=-1;   // digging out roots, a little at a time
    return k;
  }
  const list=shuffle(S.animals.filter(a=>!a.dead&&a.sp.id===id)), k=Math.ceil(list.length*frac);
  for(let j=0;j<k;j++) kill(list[j],'removed by you');
  S.animals=S.animals.filter(a=>!a.dead);
  if(frac>=1) S.away[id]=[];
  return k;
}
function rhizomeCount(idx){ let n=0; for(let i=0;i<N;i++) if(S.rhiz[i]===idx) n++; return n; }
function removeIfUnsuitable(i){ const pi=S.plant[i]; if(pi>=0 && !suitable(S.plants[pi],i)){ S.plant[i]=-1; S.bio[i]=0; } }
const BRUSH={raise:2,lower:2,plant:1,rock:1,cave:0,arch:0,litter:1,erase:1,fire:0};
function paintAt(tool,cx,cy,plantIdx){
  const r=BRUSH[tool];
  for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){
    const x=cx+dx, y=cy+dy; if(x<0||y<0||x>=COLS||y>=ROWS) continue;
    const dist=Math.hypot(dx,dy); if(dist>r+.5) continue;
    if(S.terr[y*COLS+x]===BUILD && tool!=='litter' && tool!=='erase') continue;   // buildings stay put
    const i=y*COLS+x, f=1-dist/(r+1);
    switch(tool){
      case 'raise': S.elev[i]=Math.min(1,S.elev[i]+.03*f);
        if(S.terr[i]===WATER && S.elev[i]>.22){ S.terr[i]=LAND; S.dam[i]=0; removeIfUnsuitable(i); S.distDirty=true; }
        if(S.terr[i]===LAND && S.elev[i]>.96){ S.terr[i]=ROCK; S.plant[i]=-1; }
        break;
      case 'lower': S.elev[i]=Math.max(0,S.elev[i]-.03*f);
        if(S.terr[i]===ROCK && S.elev[i]<.9) S.terr[i]=LAND;
        if(S.terr[i]!==WATER && S.elev[i]<.12){ S.terr[i]=WATER; removeIfUnsuitable(i); S.distDirty=true; }
        break;
      case 'plant': { const p=S.plants[plantIdx]; if(p && suitable(p,i) && S.plant[i]<0){ S.bio[i]=.3; S.plant[i]=p.idx; p.on=true; delete S.extinct[p.id]; } break; }   // only fills empty tiles; never replaces trees or other plants
      case 'rock': if(S.terr[i]!==WATER){ S.terr[i]=ROCK; S.plant[i]=-1; S.bio[i]=0; } break;
      case 'cave': if(S.terr[i]!==WATER){ S.terr[i]=CAVE; S.plant[i]=-1; S.bio[i]=0; } break;
      case 'arch': if(S.terr[i]!==WATER){ S.terr[i]=ARCH; S.plant[i]=-1; S.bio[i]=0; } break;
      case 'litter': if(S.terr[i]!==ROCK) S.litter[i]=Math.min(1,S.litter[i]+.35); break;
      case 'erase': if(S.dam[i]===2) removeDam(i); S.litter[i]=0; S.bones[i]=0; S.poop[i]=0; S.carr[i]=0; if(S.terr[i]===ROCK||S.terr[i]===CAVE||S.terr[i]===ARCH||S.terr[i]===BURROW){ if(S.terr[i]===BURROW) S.burrowCount--; S.terr[i]=LAND; } break;
      case 'fire': ignite(i); break;
    }
  }
}
function trophic(id,seen){
  const d=S.def[id]; if(!d||d.type!=='animal') return 1;
  seen=seen||new Set(); if(seen.has(id)) return 2; seen.add(id);
  let m=1; for(const x of d.diet) if(S.def[x]) m=Math.max(m,trophic(x,new Set(seen)));
  return m+1;
}
