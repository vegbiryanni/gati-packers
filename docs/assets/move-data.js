// One source for the initial HTML and the interactive service picker.
const gatiContent=(()=>{
const moves={
  home:{
    label:"home",
    detail:"room by room.",
    steps:[
      ["Walk room to room","List the large pieces, flag the fragile ones and check the stairs, lifts and parking at both homes."],
      ["Pack by room","We wrap breakables individually and mark each carton with its contents and destination room."],
      ["Load in order","We secure furniture and set aside the boxes you’ll need first so they come off the truck early."],
      ["Settle in","We take boxes to the rooms on their labels, place the larger pieces and check the list with you."]
    ],
    object:"A ceramic vase.",
    stages:[
      ["Check","Look closely at the rim and base for chips. A photo gives you a clear record of the vase before it travels."],
      ["Wrap","Soft paper protects the glaze. We wind bubble wrap around the neck, body and base, with extra cushioning at the rim."],
      ["Stretch film","Clear stretch film holds the bubble wrap in place and helps keep dust and splashes off the vase."],
      ["Box","Padding separates the vase from all six sides of the carton. The room label tells the crew where to unpack it."]
    ],
    faqs:[
      ["What should I share about my home?","Start with the number of rooms, floor levels and lift access. Mention furniture that may need to come apart before it fits through the door."],
      ["What should I keep with me?","Keep keys, documents, valuables, medicines and anything you need on the first night in a separate bag that travels with you."]
    ],
    message:"Hi SafeGati, I’m planning a home move"
  },
  office:{
    label:"office",
    detail:"desk by desk.",
    steps:[
      ["Map the workspace","We match each department to its new floor plan and agree on building access, lift reservations and a moving window."],
      ["Tag each desk","Your IT team disconnects equipment. We give the monitor, cable pouch and other desk items the same workstation ID."],
      ["Move in batches","We load by department and move priority teams first, in the order agreed with your office coordinator."],
      ["Hand over by team","We match desk IDs to the new layout, check the inventory with your coordinator and hand devices back to IT."]
    ],
    object:"A desk monitor.",
    stages:[
      ["Match","Before your IT team disconnects the display, record the desk number. The same ID travels with the monitor and its accessories."],
      ["Shield","A soft screen cover and four corner protectors keep the display surface away from hard edges. The desk label stays visible."],
      ["Stretch film","Clear stretch film keeps the corner protectors in place and helps shield the monitor from dust and splashes."],
      ["Box","The monitor sits upright between padded supports. Its cables travel in a separate labelled pouch so plugs stay clear of the screen."]
    ],
    faqs:[
      ["How do we plan around working hours?","Share building access times, loading bay rules and the order in which teams need their equipment. These set the schedule for each batch."],
      ["Who reconnects our computers?","Plan for your IT team to disconnect, reconnect and test devices. Grouping cables and displays by workstation helps them match each set."]
    ],
    message:"Hi SafeGati, I’m organising an office relocation"
  },
  vehicle:{
    label:"vehicle",
    detail:"from A to B.",
    steps:[
      ["Plan collection","Share the make and model of your car or bike. We’ll agree on pickup and handover points with room for the carrier."],
      ["Record its condition","At pickup, we walk around the vehicle together, photograph existing marks and record the items handed over."],
      ["Secure for transit","The loading team positions the vehicle on the carrier and checks the restraints before departure."],
      ["Check on arrival","We compare the vehicle with the pickup photos, review the handover record together and return the keys."]
    ],
    object:"A car in transit.",
    stages:[
      ["Inspect","Photograph each side and note existing marks on the handover record. These photos are the reference for delivery."],
      ["Secure","The car sits on the carrier deck. The transport crew checks the wheel restraints and clearance around the bodywork."],
      ["Compare","At delivery, check the same areas against the original photos. Record any changes before completing the handover."]
    ],
    faqs:[
      ["What details do you need for a car or bike?","Tell us the make, model, pickup area and destination. Mention low ground clearance or any issues that affect loading."],
      ["How should I prepare for pickup?","Remove personal belongings and loose accessories. Have the keys ready and confirm the required documents with the team before pickup."]
    ],
    message:"Hi SafeGati, I’d like to transport a vehicle"
  }
};
const library={
 home:{
  fridge:["Refrigerator","Share the height, width and number of doors. Empty the fridge and follow the maker’s instructions for defrosting before pickup.",{
   check:"We check the door finish and handles, then label loose shelves and trays for the same kitchen.",
   sheet:"A padded cargo sheet covers the cabinet. We fold it over the corners so the finish stays protected as the fridge passes through doorways.",
   bubble:"Bubble wrap adds cushioning at the handles and door edges, where knocks are most likely.",
   film:"Overlapping stretch film holds the padding in place without putting adhesive tape on the finish.",
   load:"The wrapped fridge travels upright in the enclosed truck, with space set aside for the labelled shelves and trays."
  }],
  ac:["Air conditioner","Arrange disconnection with a qualified AC technician. Confirm separately who will reinstall the unit at the new address.",{
   check:"We match the indoor and outdoor units and label the remote and fittings for the right room.",
   sheet:"Each unit gets its own cargo sheet. The folds protect the outer casing and keep loose fittings away from the grille.",
   film:"Clear stretch film holds each cover together. Matching labels stay visible on both pieces.",
   load:"The units go into the truck as a pair. We keep other cartons clear of the fan and grille."
  }],
  tv:["Television","Share the screen size and whether the TV is wall-mounted. Keep the original carton and foam if you still have them.",{
   check:"We record the condition of the display and match the stand, cables and remote to the screen.",
   sheet:"A soft cover goes over the screen first. A padded sheet surrounds the frame and protects the corners.",
   bubble:"The outer cushioning sits around the protected frame. The screen stays clear of pressure from straps and accessories.",
   film:"Stretch film keeps the protective layers together. The screen side is marked so it’s easy to recognise.",
   load:"The protected TV travels upright, separated from heavy furniture. We check that nothing rests against the display."
  }],
  bed:["Bed frame","Tell us if the bed has storage, a hydraulic lift or a fixed headboard. These details affect dismantling time and access.",{
   check:"We check the joints and photograph how the headboard, side rails and supports fit together.",
   parts:"The frame comes apart into labelled sections. Screws, brackets and bolts travel in a marked hardware pouch.",
   sheet:"The headboard and rails get padded separately. Finished surfaces face inwards and the corners are covered.",
   film:"Stretch film holds the labelled parts in bundles so the rails and fittings stay together.",
   load:"The bundles go into the enclosed truck along the side wall. The room label tells the delivery crew where each piece goes."
  }],
  vase:["Ceramic vase","Point out existing chips and let us know if the vase has a loose lid, a repaired handle or a delicate finish."]
 },
 office:{
  desktop:["Desktop computer","Have your IT team back up and shut down the workstation. Mark the desk number on the tower, display and accessories.",{
   check:"We match the tower and display with the cable pouch. A common desk number follows every piece.",
   sheet:"Separate padded covers protect the display and the tower. Plugs and accessories stay away from the screen.",
   bubble:"A second layer cushions the corners of both units, with extra protection around the monitor frame.",
   film:"Stretch film holds the covers in place. The desk number stays visible for the receiving team.",
   load:"We group the components by workstation in the truck and follow the agreed unloading order for each department."
  }],
  rack:["Server rack","Share rack dimensions, weight and access restrictions. Your IT team handles shutdown, data, cabling and removal of equipment before the empty rack moves.",{
   check:"We compare the empty cabinet with the lift, door and loading bay dimensions. Removable parts receive matching labels.",
   sheet:"A cargo sheet covers the frame, door edges and panels. Each detachable part is protected separately.",
   film:"An outer film keeps the padding together and the cabinet ID visible during handling.",
   load:"We confirm the loading equipment and access plan before moving the empty cabinet into its allocated position."
  }],
  chair:["Office chair","Count chairs by department and flag any with loose armrests or damaged castors.",{
   check:"We check the seat, backrest and base, then record the destination floor or workstation group.",
   sheet:"A padded sheet protects the upholstery, arms and wheelbase. Folds separate the base from the seat fabric.",
   bubble:"Bubble wrap cushions the armrests, base and exposed edges of the backrest.",
   load:"The chairs are grouped in the truck by floor, with the bases kept away from screens and finished surfaces."
  }],
  table:["Office table","Measure the longest edge and the narrowest doorway. Tell us about attached cable trays, drawers or glass tops.",{
   check:"We check the corners, legs and drawer unit. A destination label identifies the room or floor.",
   sheet:"Padded sheets cover the tabletop and legs, with extra folds over exposed corners.",
   bubble:"Bubble wrap cushions the edges, legs and drawer fronts so they stay protected through narrow passages.",
   load:"We place the table in the truck with the top protected from other furniture. The unloading team checks the floor label."
  }],
  monitor:["Desk monitor","Keep the stand, mounting hardware and cable pouch together. A matching desk ID makes it easier to rebuild a workstation."]
 },
 vehicle:{
  car:["Car","Share the model, ground clearance and access at both ends. Confirm the carrier meeting point and keep the pickup photos until delivery.",{
   ramp:"At the agreed collection point, we record existing marks and check the ramp clearance as the car enters the enclosed carrier.",
   secure:"This cutaway shows the wheel restraints inside the carrier. The team checks wheel positions and clearance around the body before departure.",
   inspect:"At delivery, compare the panels, glass and wheels with the pickup photos. Note any changes on the handover record before accepting the keys."
  }],
  bike:["Bike or scooter","Share the make and model, remove loose accessories and photograph both sides before handover.",{
   check:"We record the mirrors, body panels, wheels and seat. The pickup record travels with the bike.",
   sheet:"Padded cargo sheets cover the handlebars, mirrors, seat and body. The wrapping extends around both tyres.",
   film:"Clear stretch film goes around the covered bike in overlapping passes. This holds the padding and helps keep out dust and splashes.",
   load:"The covered bike moves into an enclosed truck. Its position is secured independently of the other packed goods.",
   inspect:"At the destination we remove the wrapping and compare the bodywork, wheels and mirrors with the pickup record."
  }]
 }
};
const guideCopy={
 home:[
  ["A room-by-room list","Start with the largest items in each room. Include appliances, storage beds and wardrobes, then estimate the number of cartons. Photos help with unusually shaped pieces."],
  ["Access at both homes","Share floor numbers, lift dimensions and the walk from the parking spot to the entrance. Check whether the society needs a gate pass or a reserved lift slot."],
  ["The first night","Keep medicines, keys and documents with you. Label a separate carton for bedding, chargers and kitchen essentials so it can come off the truck first."]],
 office:[
  ["A desk and asset register","List the desks, screens and towers by department. Mark shared equipment such as printers separately and give each item a destination on the new floor plan."],
  ["A handover window","Agree on a shutdown time with IT. Check the loading bay, goods lift and security list at both offices, including any restrictions on weekend moves."],
  ["An order for restarting","Decide which teams need their desks first. Give the receiving lead the inventory so they can check each batch before IT starts reconnecting equipment."]],
 vehicle:[
  ["The right carrier","Share the vehicle model, dimensions and any modifications. Mention low clearance, a separate top box or a vehicle that does not start before confirming transport."],
  ["A collection point","A car carrier may need a wider approach than a household truck. Agree on the exact pickup and delivery points and who will be present at each."],
  ["A condition record","Photograph all sides, wheels and existing marks. Record the odometer and key count, remove personal items and confirm which documents the team needs."]]
};
const labels={check:"Check",sheet:"Cargo sheet",bubble:"Bubble wrap",film:"Film",load:"Load",parts:"Dismantle",ramp:"Ramp",secure:"Inside",inspect:"Inspect"};
const selected={home:"fridge",office:"desktop",vehicle:"car"};
return {moves,library,guideCopy,labels,selected};
})();
if(typeof module!=="undefined")module.exports=gatiContent;
