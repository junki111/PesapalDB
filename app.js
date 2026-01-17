import express from 'express'
import Database from './engine.js'

const app = express()
const db = new Database()

app.use(express.json())

// Endpoint to create a table
app.post('/table', (req, res) => {
    const { name, schema } = req.body
    try {
        db.createTable(name, schema)
        res.status(201).send(`${name} created successfully`)
    } catch (e) {
        res.status(400).send(e.message)
    }
})

// Endpoint to insert a record
app.post('/table/:name/record', (req, res) => {
    const tableName = req.params.name
    const record = req.body
    try {
        const result = db.insert(tableName, record)
        res.status(201).send(result)
    } catch (e) {
        res.status(400).send(e.message)
    }
})

// Endpoint to select records
app.get('/table/:name/records', (req, res) => {
    const tableName = req.params.name
    const whereClause = req.query.where || null
    try {
        const results = db.select(tableName, whereClause)
        res.status(200).json(results)
    } catch (e) {
        res.status(400).send(e.message)
    }
})

// Endpoint to delete records
app.delete('/table/:name/records', (req, res) => {
    const tableName = req.params.name
    const whereClause = req.query.where
    try {
        const result = db.delete(tableName, whereClause)
        res.status(200).send(result)
    } catch (e) {
        res.status(400).send(e.message)
    }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})

export default app