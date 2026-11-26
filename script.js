// ======================================
// ALL TOOLS MANAGER
// Link management using JavaScript
// ======================================


// Load saved websites from Local Storage

let websites = JSON.parse(
    localStorage.getItem("allToolsWebsites")
) || [];

let editingIndex = null;

let selectedCategory = "All";


// ======================================
// SAVE DATA
// ======================================

function saveToStorage() {

    localStorage.setItem(
        "allToolsWebsites",
        JSON.stringify(websites)
    );

}


// ======================================
// OPEN ADD / EDIT FORM
// ======================================

function openForm(index = null) {

    editingIndex = index;

    const modal = document.getElementById("linkModal");

    modal.style.display = "flex";

    if (index !== null) {

        document.getElementById("formTitle").textContent =
            "Edit Link";

        document.getElementById("websiteName").value =
            websites[index].name;

        document.getElementById("websiteURL").value =
            websites[index].url;

        document.getElementById("websiteCategory").value =
            websites[index].category;

    } else {

        document.getElementById("formTitle").textContent =
            "Add New Link";

        document.getElementById("websiteName").value = "";

        document.getElementById("websiteURL").value = "";

        document.getElementById("websiteCategory").value =
            "AI Tools";

    }

}


// ======================================
// CLOSE FORM
// ======================================

function closeForm() {

    document.getElementById("linkModal").style.display =
        "none";

}


// ======================================
// ADD OR UPDATE WEBSITE
// ======================================

function saveLink() {

    const name = document.getElementById("websiteName")
        .value.trim();

    const url = document.getElementById("websiteURL")
        .value.trim();

    const category = document.getElementById("websiteCategory")
        .value;


    // Check empty fields

    if (!name || !url) {

        alert("Please enter website name and URL.");

        return;

    }


    // Validate URL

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


    // Create website object

    const website = {

        name: name,

        url: validURL.href,

        category: category

    };


    // Update existing link or add new link

    if (editingIndex !== null) {

        websites[editingIndex] = website;

    } else {

        websites.push(website);

    }


    // Save and refresh

    saveToStorage();

    displayLinks();

    closeForm();

}


// ======================================
// DELETE WEBSITE
// ======================================

function deleteLink(index) {

    const confirmation = confirm(
        "Are you sure you want to delete this website?"
    );

    if (confirmation) {

        websites.splice(index, 1);

        saveToStorage();

        displayLinks();

    }

}


// ======================================
// EDIT WEBSITE
// ======================================

function editLink(index) {

    openForm(index);

}


// ======================================
// DISPLAY WEBSITES
// ======================================

function displayLinks() {

    const container = document.getElementById("linkContainer");

    const searchInput = document.getElementById("searchInput");

    const search = searchInput.value.toLowerCase().trim();

    container.replaceChildren();


    // Filter websites based on search and category

    const filteredLinks = websites
        .map((website, index) => ({
            ...website,
            index
        }))
        .filter(website => {

            const matchesSearch =
                website.name.toLowerCase().includes(search) ||
                website.url.toLowerCase().includes(search);

            const matchesCategory =
                selectedCategory === "All" ||
                website.category === selectedCategory;

            return matchesSearch && matchesCategory;

        });


    // Update total links count

    document.getElementById("linkCount").textContent =
        filteredLinks.length +
        (filteredLinks.length === 1 ? " Link" : " Links");


    // Show empty message

    if (filteredLinks.length === 0) {

        const message = document.createElement("div");

        message.className = "empty-message";

        message.textContent =
            "No links found. Click Add New Link to get started!";

        container.appendChild(message);

        return;

    }


    // Create website cards

    filteredLinks.forEach(website => {

        const card = document.createElement("div");

        card.className = "link-card";


        // Website name

        const title = document.createElement("h3");

        title.textContent = website.name;


        // Website URL

        const link = document.createElement("a");

        link.textContent = website.url;

        link.href = website.url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";


        // Category

        const category = document.createElement("span");

        category.className = "category";

        category.textContent = website.category;


        // Action buttons

        const actions = document.createElement("div");

        actions.className = "card-actions";


        // Edit button

        const editButton = document.createElement("button");

        editButton.className = "edit-button";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {

            editLink(website.index);

        });


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            deleteLink(website.index);

        });


        // Add buttons to card

        actions.append(editButton, deleteButton);


        // Add elements to card

        card.append(title, link, category, actions);


        // Display card

        container.appendChild(card);

    });

}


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
// CLOSE MODAL WHEN CLICKING OUTSIDE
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