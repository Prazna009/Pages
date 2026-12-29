import { supabase } from "../config/supabaseClient.js"

function mapProfile(profile) {
    return {
        id: profile.id,
        displayName: profile.display_name,
        photoPath: profile.photo_path,
        theme: profile.theme,
        writingFont: profile.writing_font,
        calmColor: profile.calm_color,
        tiltPolaroids: profile.tilt_polaroids
    };
}

export async function getOrCreateProfile(user){
    // 1. Check whether the profile already exists
    const { data : existingProfile, error: fetchError} = await supabase
        .from("profiles")
        .select("*")
        .eq("id",user.id)
        .maybeSingle();
    
    if(fetchError) throw fetchError;

    //2. if profie exists return it
    if(existingProfile){
        return mapProfile(existingProfile)
    }

    //3. if profile doesnt exist create one
    //ake the data property and name its value newProfile
    const { data : newProfile, error:insertError } = await supabase
        .from("profiles")
        .insert({
            id : user.id,
            display_name : user.user_metadata?.display_name || ''
        })
        .select()
        .single();
    
    //4. handle insertion errors
    if(insertError){

        // Check if another request created the profile first
        if(insertError.code === "23505"){
            const {data:profileAfterConflict, error:retryError} = await supabase
                .from("profiles")
                .select("*")
                .eq("id",user.id)
                .maybeSingle();
            if(retryError) throw retryError

            if(profileAfterConflict){
                return mapProfile(profileAfterConflict)
            }
        }
        throw insertError
    }
    //5.return newly created profile
    return mapProfile(newProfile);

}

export async function updateProfile(userId, updates){
    
    const dbUpdates = {}

    if(updates.displayName !== undefined){
        dbUpdates.display_name = updates.displayName
    }
    if(updates.photoPath !== undefined){
        dbUpdates.photo_path = updates.photoPath
    }
    if(updates.theme !== undefined){
        dbUpdates.theme = updates.theme
    }
    if(updates.writingFont !== undefined){
        dbUpdates.writing_font = updates.writingFont
    }
    if(updates.calmColor !== undefined){
        dbUpdates.calm_color = updates.calmColor
    }
    if(updates.tiltPolaroids !== undefined){
        dbUpdates.tilt_polaroids = updates.tiltPolaroids
    }
    dbUpdates.updated_at = new Date().toISOString()

    const { data, error } = await supabase
        .from("profiles")
        .update(dbUpdates)
        .eq("id",userId)
        .select()
        .single()
    
    if (error) throw error;

    return mapProfile(data);

}