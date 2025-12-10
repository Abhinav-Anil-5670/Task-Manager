require('dotenv').config()

const app = require('./src/app')
const connectDB = require('./src/db/db')
connectDB()

const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');

const spec = YAML.load(path.join(__dirname, 'openapi.yaml'));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));




app.listen(3000,()=>{
    console.log("Sever Started at PORT 3000")
})