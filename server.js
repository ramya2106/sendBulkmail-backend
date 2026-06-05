require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sgMail = require('@sendgrid/mail');

const app =express();
app.use(cors());
app.use(express.json());

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

app.get('/',(req,res)=>{
    res.send("Bulk mail backend service is running");
})

app.post("/sendmail",async(req,res)=>{
    try{
        const{subject,msg,emaildata} = req.body;

        if(!emaildata || !emaildata.length){
            return res.status(400).json({success:false});
        }

        await sgMail.sendMultiple({
            to: emaildata,
            from: process.env.SENDER_EMAIL,
            subject,
            html: `
            <h3>Hello<h3>
            <p>${msg}</p>
            <p>Regards,<br/>Bulk Mail App</p>`,
        })

        res.json({success: true, count: emaildata.length})
    } catch (err) {
        console.error("FULL ERROR:", err);
        console.error("SENDGRID RESPONSE:", err.response?.body);

        res.status(500).json({
            success: false,
            error: err.message
        });
    }
})

const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>console.log("Server is running on",PORT))