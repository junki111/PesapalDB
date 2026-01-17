import fs from 'fs'

class Table {
    constructor (name, schema) {
        this.name = name
        this.schema = schema
        this.rows = new Map()
        this.pk = Object.keys(schema)[0] // First column is there primary key for now. Todo: Add a way to specify the primary key
    }
}

export default class Database {
    constructor (filename = 'data.json') {
        this.filename = filename
        this.tables = {}
        this.load() // for persistence
    }

    //CRUD functionality
    // Todo: Need to introduce a way of ordering the information based on the column

    // create table first
    createTable (name, schema) {
        this.tables[name] = new Table(name, schema)
        this.save()
    }

    // create
    insert (tableName, record) {
        const table = this.tables[tableName]
        const primaryKeyValue = record[table.pk]

        if (table.rows.has(primaryKeyValue)) throw new Error(`Violates Primary Key Constraint: ${primaryKeyValue} exists.`)

        table.rows.set(primaryKeyValue, record)
        this.save()

        return 'Inserted 1 row'
    }

    // read
    select (tableName, whereClause = null) {
        const table = this.tables[tableName]
        let results = Array.from(table.rows.values())

        if (whereClause) {
            const [col, val] = whereClause.split('=').map(s => s.trim().replace(/'/g, ""))
            results = results.filter(row => row[col] == val)
        }

        return results
    }

    // delete
    delete (tableName, whereClause) {
        const table = this.tables[tableName]
        const [col, val] = whereClause.split('=').map(s => s.trim().replace(/'/g, ""))
        let deleteCount = 0

        for (let [pk, row] of table.rows.entries()) {
            if (row[col] == val) {
                table.rows.delete(pk)
                deleteCount++
            }
        }

        this.save()
        return `Deleted ${deleteCount} rows`
    }

    // update
    update (tableName, whereClause, updates) {
        const table = this.tables[tableName]
        const [whereCol, whereVal] = whereClause.split('=').map(s => s.trim().replace(/'/g, ""))
        let updateCount = 0
        
        for (let row of table.rows.values()) {
            if (row[whereCol] == whereVal) {
                for (let update of updates) {
                    const [col, val] = update.split('=').map(s => s.trim().replace(/'/g, ""))
                    row[col] = val
                }
                updateCount++
            }
        }

        this.save()
        return `Updated ${updateCount} rows`
    }

    // inner join
    innerjoin (tableA, tableB, onColA, onColB) {
        const firstTable = this.tables[tableA]
        const secondTable = this.tables[tableB]
        const results = []

        for (let rowA of firstTable.rows.values()) {
            for (let rowB of secondTable.rows.values()) {
                if (rowA[onColA] === rowB[onColB]) { // There is an actual intersection
                    results.push({...rowA, ...rowB})
                }
            }
        }

        return results
    }

    save() {
        const data = {}
        for (let name in this.tables) {
            data[name] = {
                schema: this.tables[name].schema,
                rows: Array.from(this.tables[name].rows.entries())
            }
        }
        fs.writeFileSync(this.filename, JSON.stringify(data))
    }

    load() {
        if (!fs.existsSync(this.filename)) return;
        const data = JSON.parse(fs.readFileSync(this.filename))

        for (let name in data) {
            this.tables[name] = new Table(name, data[name].schema)
            this.tables[name].rows = new Map(data[name].rows)
        }
    }
}