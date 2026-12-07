// Example numbers for the synthetic mannequin; calibrate your own rig instead of copying them blindly.
export const mannequinProfile={controls:[
 {id:'abdomen',label:'Abdomen',min:-1.4,neutral:0,max:1.8,bindings:[{type:'morph',target:'abdomen',minDelta:-.8,maxDelta:1.2,clampMin:-1,clampMax:1.5},{type:'morph',target:'upperStomach',minDelta:-.3,maxDelta:.7}]},
 {id:'bust',label:'Chest',min:-.8,neutral:0,max:1.3,bindings:[{type:'morph',target:'chest',minDelta:-.7,maxDelta:1.0}]},
 {id:'waist',label:'Waist',min:-1.3,neutral:0,max:1.6,bindings:[{type:'morph',target:'waist',minDelta:-.8,maxDelta:1.0}]},
 {id:'hips',label:'Hips',min:-1.2,neutral:0,max:1.4,bindings:[{type:'morph',target:'hips',minDelta:-.75,maxDelta:1.0}]},
 {id:'height',label:'Height',min:.86,neutral:1,max:1.14,bindings:[{type:'driver',target:'verticalScale',minDelta:-.14,maxDelta:.14,clampMin:.86,clampMax:1.14}]},
]};
