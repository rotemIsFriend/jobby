// MongoDB Playground
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.

// The current database to use.
use('jobby_db');

// Create a new document in the collection.
db.getCollection('jobs').insertOne({
    "title": "Full Stack Developer",
    "company_name": "Techverse",
    "location": "Remote",
    "experience_level": "Mid",
    "technologies": ["JavaScript", "React", "Node.js"],
    "description": "Build and maintain scalable web applications.",
    "created_at": { "$date": "2025-05-18T10:00:00.000Z" }
});
