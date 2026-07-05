// DOM ELEMENTS
const genrelookup={};
let watchlist=[];
const moviecards = document.querySelectorAll(".movie-cards");
const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization:
      "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJjYmU1NjQ5NjZjZmJkM2M1M2Y3NTEyZjViYzI0M2Q2MSIsIm5iZiI6MTc4MjEyOTUyNS4zODcsInN1YiI6IjZhMzkyMzc1ZWIwNzZjYWJmMTQ1NDBiZSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.I_NVdRJUa182q3kC6hAy6M2gKr7_cGlRaNjiPrMiBxo",
  },
};
const watchlist_navbtn=document.querySelector(".watchlist-nav-btn");
const watchlist_section=document.querySelector("#watchlist-section");
const search_input=document.querySelector(".search-input");
const search_icon=document.querySelector(".search-icon");
// API
async function getGenres() {
  const response = await fetch(
    "https://api.themoviedb.org/3/genre/movie/list",
    options,
  );
  const data = await response.json();
  data.genres.forEach((genre) => {
    genrelookup[genre.id] = genre.name;
  });
}
async function getMovies(endpoint, container) {
  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${endpoint}`,
    options,
  );

  const data = await response.json();

 // console.log(data);
  rendermovies(data.results, container);
}

async function searchmovie() {
  const query = search_input.value.trim();
  if(query==="") return;
  const result = await fetch(
    `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(search_input.value)}`,
    options,
  );
  const data = await result.json();
 // console.log(data.results);
  rendermovies(data.results,moviecards[0]);
}


// RENDERING
function loadWatchlist() {
  const item = localStorage.getItem("watchlist-movie");
  if (item != null) {
    const data = JSON.parse(item);
    watchlist = data;
  }
}
function saveWatchlist(){
    const data = JSON.stringify(watchlist);
    localStorage.setItem("watchlist-movie", data);
}
function updateBookmarkIcons(btn,movie){
     if (watchlist.some((item) => item.id === movie.id)) {
           btn.classList.add("active");   
     }
     else btn.classList.remove("active");
}
function toggleWatchlist(movie){
    if(!watchlist.some(item=>item.id===movie.id)){
        watchlist.push(movie);
        saveWatchlist();
    }
    else {
      const data=watchlist.filter(item=>item.id!==movie.id);
      watchlist=data;
    }
    saveWatchlist();
    rendermovies(watchlist,moviecards[2]);
}
 function getGenreNames(ids){
      const names=[];
      ids.forEach((id)=>{
        names.push(genrelookup[id]);
      })
      const genrename = names.join(" • ");
      return genrename;
 }
function createmoviecard(movie) {
  const genreText=getGenreNames(movie.genre_ids);
  const card = document.createElement("div");
  card.classList.add("movie-card");
  const posterUrl = "https://image.tmdb.org/t/p/w500" + movie.poster_path;
  card.innerHTML = `
       <div class="poster-container">
    <img src="${posterUrl}" alt="${movie.title}">
    <button class="watchlist-btn">
      <i class="fa-solid fa-bookmark"></i>
      <span class="plus">+</span>
    </button>
    </div>
      <h3>${movie.title}</h3>
      <p>⭐ ${movie.vote_average.toFixed(1)}</p>
      <p>${genreText} • ${movie.release_date.slice(0, 4)}</p>
    `;
    const btn= card.querySelector(".watchlist-btn");
    updateBookmarkIcons(btn,movie);
    btn.addEventListener("click",()=>{
      toggleWatchlist(movie);
      updateBookmarkIcons(btn,movie);
    })
  return card;
}
function rendermovies(movies,container){
      container.innerHTML = "";
      movies.forEach((movie)=>{
            const card=createmoviecard(movie);
            container.appendChild(card);
      })
}


// APP STARTUP
async function  startApp() {
  loadWatchlist();
  rendermovies(watchlist,moviecards[2]);
  await getGenres();
  getMovies("top_rated", moviecards[0]);
  getMovies("now_playing", moviecards[1]);
}
startApp();
watchlist_navbtn.addEventListener("click",()=>{
    watchlist_section.scrollIntoView({
      behavior:"smooth"
    });
});
search_icon.addEventListener("click",()=>{
  searchmovie();
})