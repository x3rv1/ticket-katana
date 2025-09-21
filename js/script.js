// Wait for the page to fully load
document.addEventListener("DOMContentLoaded", () => {
  showFirstMovie(); // Show the first movie's details
  listAllMovies(); // List all movies in the sidebar
});

// Show details for the first movie (id = 1)
function showFirstMovie() {
  fetch("http://localhost:3000/films/1")
    .then((response) => response.json())
    .then((movie) => {
      renderMovieDetails(movie);
    });
}

// Display movie details on the right side
function renderMovieDetails(movie) {
  const poster = document.getElementById("poster");
  const title = document.getElementById("title");
  const runtime = document.getElementById("runtime");
  const description = document.getElementById("description");
  const showtime = document.getElementById("showtime");
  const tickets = document.getElementById("tickets");
  const button = document.getElementById("buy-ticket");

  const availableTickets = movie.capacity - movie.tickets_sold;

  poster.src = movie.poster;
  title.textContent = movie.title;
  runtime.textContent = `${movie.runtime} Minutes`;
  description.textContent = movie.description;
  showtime.textContent = `Show Time: ${movie.showtime}`;
  tickets.textContent = `Available Tickets: ${availableTickets}`;

  button.textContent = availableTickets > 0 ? "Buy Ticket" : "Sold Out";
  button.disabled = availableTickets === 0;

  // Handle ticket buying
  button.onclick = () => {
    if (availableTickets > 0) {
      const newTicketsSold = movie.tickets_sold + 1;

      // Update tickets_sold on the server
      fetch(`http://localhost:3000/films/${movie.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tickets_sold: newTicketsSold }),
      })
        .then((response) => response.json())
        .then((updatedMovie) => {
          renderMovieDetails(updatedMovie); // Refresh details
        });
    }
  };
}

// List all movies in the sidebar
function listAllMovies() {
  fetch("http://localhost:3000/films")
    .then((response) => response.json())
    .then((movies) => {
      const filmList = document.getElementById("films");
      filmList.innerHTML = ""; // Clear placeholder

      movies.forEach((movie) => {
        const li = document.createElement("li");
        li.className = "film item";

        const span = document.createElement("span");
        span.textContent = movie.title;
        span.style.marginRight = "10px";
        span.style.cursor = "pointer";

        // Click to show movie details
        span.onclick = () => {
          fetch(`http://localhost:3000/films/${movie.id}`)
            .then((response) => response.json())
            .then((movieData) => {
              renderMovieDetails(movieData);
            });
        };

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.style.backgroundColor = "#ff4d4d";
        deleteBtn.style.color = "white";
        deleteBtn.style.border = "none";
        deleteBtn.style.borderRadius = "4px";
        deleteBtn.style.cursor = "pointer";

        // Click to delete movie
        deleteBtn.onclick = () => {
          fetch(`http://localhost:3000/films/${movie.id}`, {
            method: "DELETE",
          }).then(() => {
            li.remove(); // Remove from list
          });
        };

        li.appendChild(span);
        li.appendChild(deleteBtn);
        filmList.appendChild(li);
      });
    });
}
