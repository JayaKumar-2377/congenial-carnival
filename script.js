// ======================================
// ALL TOOLS MANAGER
// FIREBASE REAL-TIME DATABASE
// ======================================

import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    getDocs,
    writeBatch
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


// ======================================
// FIREBASE CONFIGURATION
// ======================================

const firebaseConfig = {

    apiKey: "PASTE_YOUR_API_KEY",

    authDomain: "all-tools-manager.firebaseapp.com",

    projectId: "all-tools-manager",

    storageBucket: "all-tools-manager.firebasestorage.app",

    messagingSenderId: "222589915798",

    appId: "1:222589915798:web:dd4822b08f565fa4c6a8b7"

};


// Initialize Firebase

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const websitesCollection = collection(db, "websites");


// ======================================
// GLOBAL VARIABLES
// ======================================

let websites = [];

let editingId = null;

let selectedCategory = "All";


// ======================================
// REAL-TIME DATABASE LISTENER
// ======================================

onSnapshot(websitesCollection, (snapshot) => {

    websites = snapshot.docs.map(document => ({

        id: document.id,

        ...document.data()

    }));

    displayLinks();

}, (error) => {

    console.error("Firebase error:", error);

    alert("Unable to load shared links. Check Firebase settings and database rules.");

});


// ======================================
// MIGRATE EXISTING LOCAL LINKS
// ======================================

async function migrateOldLinks() {

    try {

        const alreadyMigrated = localStorage.getItem(
            "allToolsFirebaseMigrationDone"
        );

        if (alreadyMigrated) return;

        const existingLinks = JSON.parse(
            localStorage.getItem("allToolsWebsites")
        ) || [];

        const cloudData = await getDocs(websitesCollection);

        if (cloudData.empty && existingLinks.length > 0) {

            const batch = writeBatch(db);

            existingLinks.forEach(website => {

                const newDocument = doc(websitesCollection);

                batch.set(newDocument, {

                    name: website.name,

                    url: website.url,

                    category: website.category,

                    createdAt: Date.now()

                });

            });

            await batch.commit();

        }

        localStorage.setItem(
            "allToolsFirebaseMigrationDone",
            "true"
        );

        console.log("Old links migration completed.");

    } catch (error) {

        console.error("Migration error:", error);

    }

}

migrateOldLinks();


// ======================================
// OPEN ADD / EDIT FORM
// ======================================

window.openForm = function(id = null) {

    editingId = id;

    const modal = document.getElementById("linkModal");

    modal.style.display = "flex";

    if (id !== null) {

        const website = websites.find(item => item.id === id);

        if (!website) return;

        document.getElementById("formTitle").textContent =
            "Edit Link";

        document.getElementById("websiteName").value =
            website.name;

        document.getElementById("websiteURL").value =
            website.url;

        document.getElementById("websiteCategory").value =
            website.category;

    } else {

        document.getElementById("formTitle").textContent =
            "Add New Link";

        document.getElementById("websiteName").value = "";

        document.getElementById("websiteURL").value = "";

        document.getElementById("websiteCategory").value =
            "AI Tools";

    }

};


// ======================================
// CLOSE FORM
// ======================================

window.closeForm = function() {

    document.getElementById("linkModal").style.display =
        "none";

};


// ======================================
// ADD OR UPDATE WEBSITE
// ======================================

window.saveLink = async function() {

    const name = document.getElementById("websiteName")
        .value.trim();

    const url = document.getElementById("websiteURL")
        .value.trim();

    const category = document.getElementById("websiteCategory")
        .value;

    if (!name || !url) {

        alert("Please enter website name and URL.");

        return;

    }

    let validURL;

    try {

        validURL = new URL(url);

        if (
            validURL.protocol !== "https:" &&
            validURL.protocol !== "http:"
        ) {

            throw new Error("Invalid URL");

        }

    } catch {

        alert("Please enter a valid URL starting with https://");

        return;

    }

    const website = {

        name: name,

        url: validURL.href,

        category: category

    };

    try {

        if (editingId !== null) {

            await updateDoc(
                doc(db, "websites", editingId),
                website
            );

        } else {

            await addDoc(websitesCollection, {

                ...website,

                createdAt: Date.now()

            });

        }

        closeForm();

    } catch (error) {

        console.error(error);

        alert("Unable to save link. Please check Firebase rules.");

    }

};


// ======================================
// DELETE WEBSITE
// ======================================

window.deleteLink = async function(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this website?"
    );

    if (!confirmation) return;

    try {

        await deleteDoc(doc(db, "websites", id));

    } catch (error) {

        console.error(error);

        alert("Unable to delete link.");

    }

};


// ======================================
// EDIT WEBSITE
// ======================================

window.editLink = function(id) {

    openForm(id);

};


// ======================================
// DISPLAY WEBSITES
// ======================================

window.displayLinks = function() {

    const container = document.getElementById("linkContainer");

    const searchInput = document.getElementById("searchInput");

    const search = searchInput.value.toLowerCase().trim();

    container.replaceChildren();

    const filteredLinks = websites.filter(website => {

        const matchesSearch =
            website.name.toLowerCase().includes(search) ||
            website.url.toLowerCase().includes(search);

        const matchesCategory =
            selectedCategory === "All" ||
            website.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    document.getElementById("linkCount").textContent =
        filteredLinks.length +
        (filteredLinks.length === 1 ? " Link" : " Links");

    if (filteredLinks.length === 0) {

        const message = document.createElement("div");

        message.className = "empty-message";

        message.textContent =
            "No links found. Click Add New Link to get started!";

        container.appendChild(message);

        return;

    }

    filteredLinks.forEach(website => {

        const card = document.createElement("div");

        card.className = "link-card";

        const title = document.createElement("h3");

        title.textContent = website.name;

        const link = document.createElement("a");

        link.textContent = website.url;

        link.href = website.url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        const category = document.createElement("span");

        category.className = "category";

        category.textContent = website.category;

        const actions = document.createElement("div");

        actions.className = "card-actions";

        const editButton = document.createElement("button");

        editButton.className = "edit-button";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {

            editLink(website.id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            deleteLink(website.id);

        });

        actions.append(editButton, deleteButton);

        card.append(title, link, category, actions);

        container.appendChild(card);

    });

};


// ======================================
// CATEGORY FILTERS
// ======================================

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelector(".filter.active")
            ?.classList.remove("active");

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        displayLinks();

    });

});


// ======================================
// CLOSE MODAL OUTSIDE CLICK
// ======================================

document.getElementById("linkModal")
    .addEventListener("click", event => {

        if (event.target.id === "linkModal") {

            closeForm();

        }

    });


// ======================================
// INITIAL DISPLAY
// ======================================

displayLinks();