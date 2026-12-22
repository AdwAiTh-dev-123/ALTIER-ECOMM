import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateSendOtp = (req,res,next) => {
    const {email} = req.body;

    if(!email){
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
            success:false,
            message:MESSAGES.AUTH.EMAIL_REQUIRED
        })
    }

    const trimmedEmail = email.toLowerCase().trim();
    const emailRegex  = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!emailRegex.test(trimmedEmail)){
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
            success:false,
            message:MESSAGES.AUTH.INVALID_EMAIL
        })
    }


    req.body.email = trimmedEmail;
    next()


}