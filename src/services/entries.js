//this page is used to directly interact with local storage
const STORAGE_KEY ="pages_entries"

//read all entries from local storage
function readAllEntries(){
    const savedEntries = localStorage.getItem(STORAGE_KEY);
    return savedEntries ? JSON.parse(savedEntries) : []
}

//save all entries to local storage
function saveAllEntries(entries){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

// get all entries
export async function getEntries(){
    return readAllEntries();
}

// get an entry by id
export async function getEntryById(id){
    const entries=readAllEntries();
    return entries.find(entry => entry.id === id) || null
}

// create a new entry
export async function createEntry(entry){
    const entries = readAllEntries()
    const newEntry = {
        id : crypto.randomUUID(),
        ...entry,
        createdAt : new Date().toISOString(),
        updatedAt : new Date().toISOString()

    };
    entries.unshift(newEntry)
    saveAllEntries(entries);
    return newEntry;
}

// update an entry by id
export async function updateEntry(id,updates){
    const entries = readAllEntries();
    let updatedEntry = null;
    const updatedEntries = entries.map((entry) => {
        if(entry.id===id){
            updatedEntry = {
                ...entry,
                ...updates,
                updatedAt : new Date().toISOString()
            };
            return updatedEntry;
        }
        return entry;
    })
    saveAllEntries(updatedEntries);
    return updatedEntry;
}

// delete an entry by id
export async function deleteEntry(id){
    const entries= readAllEntries();

    const filteredEntries = entries.filter(
        (entry)=>entry.id!==id
    )
    saveAllEntries(filteredEntries);
}