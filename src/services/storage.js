import { supabase } from "../config/supabaseClient.js"

const bucket = "journal-media"

export async function resizeImageToBlob(file, maxSize, quality, cropToSquare = false) {
    const image = await createImageBitmap(file);

    try {
        const cropSize = Math.min(image.width, image.height);
        const scale = Math.min(1, maxSize / (cropToSquare ? cropSize : Math.max(image.width, image.height)));
        const width = cropToSquare
            ? Math.round(cropSize * scale)
            : Math.round(image.width * scale);
        const height = cropToSquare
            ? width
            : Math.round(image.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not resize image.");

        if (cropToSquare) {
            const sourceX = (image.width - cropSize) / 2;
            const sourceY = (image.height - cropSize) / 2;
            context.drawImage(image, sourceX, sourceY, cropSize, cropSize, 0, 0, width, height);
        } else {
            context.drawImage(image, 0, 0, width, height);
        }

        return await new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) resolve(blob);
                else reject(new Error("Could not resize image."));
            }, "image/jpeg", quality);
        });
    } finally {
        image.close();
    }
}

//to upload a file
export async function uploadJournalImage(path,fileOrBlob){
    if(!fileOrBlob){
        throw new Error("No image selected")
    }

    const { data, error} = await supabase.storage
        .from(bucket)
        .upload(path, fileOrBlob,{
            upsert : true,
            contentType : fileOrBlob.type || "image/jpeg"
        });
    if(error){
        throw error
    }

    return data.path
        
}

// 2. Generate a temporary signed URL
export async function getSignedUrl(path) {
    if (!path) return null;

    const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, 3600);

    if (error) throw error;

    return data.signedUrl;
}

// 3. Delete an image from Storage
export async function removeMedia(path) {
    if (!path) return;

    const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);

    if (error) throw error;
}


// 4. Generate signed URLs for multiple images
export async function getSignedUrls(paths) {
    const validPaths = paths.filter(Boolean);

    if (validPaths.length === 0) return {};

    const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrls(validPaths, 3600);

    if (error) throw error;

    return Object.fromEntries(
        data.map(item => [item.path, item.signedUrl])
    );
}