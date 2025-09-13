const z = require('zod');


const movieSchema = z.object({
    title: z.string({
        invalid_type_error: 'Title must be a string',
        required_error: 'Title is required'
    }),
    year: z.number().int().min(1888).max(new Date().getFullYear()),
    director: z.string(),
    duration: z.number().int().min(40),
    rate: z.number().min(0).max(10).default(5),
    poster: z.string().url(),
    genre: z.array(
        z.enum(['Action', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Thriller', 'Western', 'Sci-Fi', 'Documentary'])
    ).min(1)

})


function validateMovie(data){
    return movieSchema.safeParse(data);
}

function validatePartialMovie(data){
    return movieSchema.partial().safeParse(data);
}

module.exports = {
    validateMovie,
    validatePartialMovie,
} 