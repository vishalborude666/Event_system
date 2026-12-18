const Event = require("../models/Event");


exports.getAllEvents=async(req,res)=>{

try{
const filters={};
    if(req.query.category){
        filters.category=req.query.category;
    }
    if(req.query.ticketPrice){
        filters.ticketPrice=req.query.ticketPrice;
    }

    const event = await Event.find();
    res.json(event);

}catch(error){
    res.status(500).json
}

}   

exports.getEventById=async(req,res)=>{
    try{
        const event = await Event.findById(req.params.id);
        if(!event){
            return res.status(404).json({message:"Event not found"});
        }
        res.json(event);
    }catch(error){
        res.status(500).json({message:"Error fetching event"});
    }

}


exports.createEvent=async(req,res)=>{
    const {title,description,date,location,category,totalSeats,availableSeats,ticketPrice,img}=req.body;
    try{
        const event = new Event({
            title,
            description,
            date,
            location,
            category,
            totalSeats,
            availableSeats,
            ticketPrice,
            img,
        });
        res.status(201).json({event});
    } catch(error){
        res.status(500).json({error: error.message});
    }
}

exports.updateEvent=async(req,res)=>{
    const {title,description,date,location,category,totalSeats,availableSeats,ticketPrice,img}=req.body;
    try{
        const event = await Event.findByAndUpdate(req.params.id,{
            title,
            description,
            date,
            location,
            category,
            totalSeats,
            availableSeats,
            ticketPrice,
            img,
        },{new:true});
        if(!event){
            return res.status(404).json({message:"Event not found"});
        }
        res.json(event);
    } catch(error){
        res.status(500).json({error: error.message});
    }
}



exports.deleteEvent=async(req,res)=>{
    try{
        const event = await Event.findByIdAndDelete(req.params.id);
        if(!event){
            return res.status (404).json({message:"Event not found"});
        }
        res.json({message: "Event deleted successfully"});
    } catch(error){
        res.status(500).json({error: error.message});
    }
}