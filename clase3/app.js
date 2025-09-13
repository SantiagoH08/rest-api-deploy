const express = require('express');
const crypto = require('node:crypto');
const movies = require('./movies.json');
const { validateMovie,validatePartialMovie } = require('./movies');

const app = express();

const ACCEPTED_ORIGINS = [
    'http://localhost:8080',
    'http://localhost:5500',
    'https://my-movies.com',
];

app.disable('x-powered-by');
app.use(express.json());

app.get('/movies', (req, res) => {
    const origin = req.get('Origin');
    if (ACCEPTED_ORIGINS.includes(origin) || !origin) {
        res.header('Access-Control-Allow-Origin', origin);
    }
    const { genre } = req.query;
    if (genre) {
        const filteredMovies = movies.filter(
            movie => movie.genre.some(g => g.toLowerCase() === genre.toLowerCase())
        )
        return res.json(filteredMovies);
    }
    res.json(movies);
});

app.get('/movies/:id', (req, res) => {
    const { id } = req.params;
    const movie = movies.find(m=> m.id === id)
    if(movie){
        res.json(movie);
    }else{
        res.status(404).json({ error: 'Movie not found' });
    }
});

app.patch('/movies/:id', (req, res) => {
    const { id } = req.params;
    const result = validatePartialMovie(req.body);

    if(!result.success){
        return res.status(400).json({
            error: JSON.parse(result.error.message),
        }); 
    }
    
    const movieIndex = movies.findIndex(m=> m.id === id)    

    if(movieIndex === -1){
        return res.status(404).json({ error: 'Movie not found' });
    }
    
    const updatedMovie = {
        ...movies[movieIndex],
        ...result.data,
    };

    movies[movieIndex] = updatedMovie;
    res.json(updatedMovie);
});

app.post('/movies', (req, res) => {

    const result = validateMovie(req.body);
    if(!result.success){
        return res.status(400).json({
            error: JSON.parse(result.error.message),
        });
    }

    const newMovie = {
        id: crypto.randomUUID(),
        ...result.data,
    };
    movies.push(newMovie);
    res.status(201).json(newMovie);
});

app.delete('/movies/:id', (req, res) => {
    const origin = req.get('Origin');
    if (ACCEPTED_ORIGINS.includes(origin) || !origin) {
        res.header('Access-Control-Allow-Origin', origin);
    }

    const { id } = req.params;
    const movieIndex = movies.findIndex(m=> m.id === id)

    if(movieIndex === -1){
        return res.status(404).json({ error: 'Movie not found' });
    }
    movies.splice(movieIndex, 1);
    return res.status(204).json({message: 'Movie deleted'});
});

app.options('/movies/:id', (req, res) => {
    const origin = req.get('Origin');
    if (ACCEPTED_ORIGINS.includes(origin) || !origin) {
        res.header('Access-Control-Allow-Origin', origin);
        res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    }

    res.send(204)
});



const desiredPort = process.env.PORT ?? 1234;
app.listen(desiredPort, () => {
    console.log(`Server listening on http://localhost:${desiredPort}`);
});