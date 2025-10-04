const {createPool} = require('mysql')

const pool = createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "shivadb",
    connectionLimit: 10,
})