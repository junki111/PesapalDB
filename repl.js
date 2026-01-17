import readline from 'readline'
import Database from './engine.js'
import chalk from 'chalk'

const db = new Database()
const rl = readline.createInterface({input: process.stdin, output: process.stdout})

console.log(chalk.blue.bold("PesapalDB v0.1 - Ready"))

const prompt = () => {
    rl.question(chalk.green('sql> '), (input) => {
        try {
            if (input.startsWith('CREATE TABLE')) {
                const match = input.match(/CREATE TABLE (\w+) \((.+)\)/)
                const schema = {}

                match[2].split(',').forEach(c => schema[c.trim()] = 'string')

                db.createTable(match[1], schema)

                console.log(`${match[1]} created successfully`) // Todo: fetch the table name and print it
            } else if (input.startsWith('INSERT INTO')) {
                const match = input.match(/INSERT INTO (\w+) \((.+)\) VALUES \((.+)\)/)
                const table = db.tables[match[1]]
                const columns = match[2].split(',').map(c => c.trim())
                const values = match[3].split(',').map(v => v.trim().replace(/'/g, ""))
                const record = {}

                columns.forEach((col, idx) => {
                    record[col] = values[idx]
                })
                const result = db.insert(match[1], record)
                console.log(chalk.yellow("Row inserted successfully"))
            } else if (input.startsWith('SELECT')) {
                const match = input.match(/SELECT \* FROM (\w+)( WHERE (.+))?/)
                const whereClause = match[3] ? match[3] : null
                const results = db.select(match[1], whereClause)
                console.table(results)
            } 
            else if (input.startsWith('DELETE FROM')) {
                const match = input.match(/DELETE FROM (\w+) WHERE (.+)/)
                const result = db.delete(match[1], match[2])
                console.log(chalk.yellow(result))
            } else if (input.startsWith('UPDATE')) {
                const match = input.match(/UPDATE (\w+) SET (.+) WHERE (.+)/)
                const updates = match[2].split(',').map(s => s.trim())
                const result = db.update(match[1], match[3], updates)
                console.log(chalk.yellow(result))
            } else {
                console.log(chalk.red("Unrecognized command"))
            }
        } catch (e) {
            console.log(chalk.red(`Error: ${e.message}`))
        }
        prompt()
    })
}