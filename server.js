const express = require("express");
const cors = require("cors");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const streamifier = require("streamifier");

const app = express();

app.use(cors());

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 200 * 1024 * 1024
    }
});


/* ================= CLOUDINARY ================= */

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});


/* ================= HOME ================= */

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Cloudinary Video API is Running"
    });

});


/* ================= VIDEO UPLOAD ================= */

app.post(
    "/upload",
    upload.single("file"),
    async (req, res) => {

        try {

            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    error: "No video file received"
                });

            }


            console.log(
                "Video received:",
                req.file.originalname
            );


            console.log(
                "File size:",
                req.file.size
            );


            const result =
                await new Promise(
                    (resolve, reject) => {

                        const uploadStream =
                            cloudinary.uploader.upload_stream(
                                {
                                    resource_type: "video",
                                    folder: "videos"
                                },

                                (error, result) => {

                                    if (error) {

                                        reject(error);

                                    } else {

                                        resolve(result);

                                    }

                                }
                            );


                        streamifier
                            .createReadStream(
                                req.file.buffer
                            )
                            .pipe(uploadStream);

                    }
                );


            console.log(
                "Cloudinary upload successful"
            );


            res.json({

                success: true,

                url: result.secure_url,

                public_id:
                    result.public_id,

                duration:
                    result.duration,

                format:
                    result.format,

                bytes:
                    result.bytes

            });


        }

        catch (error) {

            console.error(
                "Cloudinary Error:",
                error
            );


            res.status(500).json({

                success: false,

                error:
                    error.message ||
                    "Video upload failed"

            });

        }

    }
);


/* ================= SERVER ================= */

const PORT =
    process.env.PORT || 3000;


app.listen(
    PORT,
    () => {

        console.log(
            `Server running on port ${PORT}`
        );

    }
);
