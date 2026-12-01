const favoritesList =
    document.getElementById("favoritesList");

const favoritesStatus =
    document.getElementById("favoritesStatus");

// Helper: Create an element with text
function textElement(tag, content, className = "") {
    const element = document.createElement(tag);

    element.textContent = content;

    if (className) {
        element.className = className;
    }

    return element;
}

// Load favorites from MongoDB
async function loadFavorites() {
    favoritesStatus.textContent = "Loading favorites...";
    favoritesList.replaceChildren();

    try {
        const response = await fetch("/api/favorites", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (response.status === 401) {
            window.location.href = "/login.html";
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Could not load favorites."
            );
        }

        if (data.favorites.length === 0) {
            favoritesStatus.textContent =
                "You haven't saved any coffees yet!";
            return;
        }

        favoritesStatus.textContent =
            `You have ${data.favorites.length} saved coffee(s).`;

        data.favorites.forEach(coffee => {
            favoritesList.appendChild(
                createFavoriteCard(coffee)
            );
        });

    } catch (error) {
        favoritesStatus.textContent = error.message;
    }
}

// Create a coffee card
function createFavoriteCard(coffee) {
    const card = document.createElement("article");
    card.className = "favorite-card";

    card.appendChild(
        textElement("h3", coffee.name)
    );

    card.appendChild(
        textElement("p", coffee.description)
    );

    card.appendChild(
        textElement("h4", "Ingredients")
    );

    const ingredientsList = document.createElement("ul");

    coffee.ingredients.forEach(ingredient => {
        ingredientsList.appendChild(
            textElement("li", ingredient)
        );
    });

    card.appendChild(ingredientsList);

    card.appendChild(
        textElement("h4", "Why This Coffee?")
    );

    card.appendChild(
        textElement("p", coffee.reason)
    );

    // Display preferences
    if (coffee.preferences) {
        const p = coffee.preferences;

        card.appendChild(
            textElement(
                "p",
                `${p.temperature} · ${p.sweetness} sweetness · ` +
                `${p.strength} strength · ${p.milk} milk`,
                "favorite-preferences"
            )
        );
    }

    // Delete button
    const deleteBtn = document.createElement("button");

    deleteBtn.type = "button";
    deleteBtn.className = "delete-favorite";
    deleteBtn.textContent = "Remove Favorite";

    deleteBtn.addEventListener("click", async () => {
        const confirmed = confirm(
            `Remove "${coffee.name}" from your favorites?`
        );

        if (!confirmed) return;

        deleteBtn.disabled = true;
        deleteBtn.textContent = "Removing...";

        try {
            const response = await fetch(
                `/api/favorites/${coffee._id}`,
                {
                    method: "DELETE",
                    credentials: "same-origin"
                }
            );

            if (response.status === 401) {
                window.location.href = "/login.html";
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Delete failed."
                );
            }

            await loadFavorites();

        } catch (error) {
            favoritesStatus.textContent = error.message;
            deleteBtn.disabled = false;
            deleteBtn.textContent = "Remove Favorite";
        }
    });

    card.appendChild(deleteBtn);

    return card;
}

// Logout
document.getElementById("logoutBtn")
    .addEventListener("click", async () => {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            window.location.href = "/";

        } catch (error) {
            favoritesStatus.textContent = error.message;
        }
    });

loadFavorites();