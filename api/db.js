import mongoose from 'mongoose'

export const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://localhost/urbana-home")
        console.log(">>> BASE DE DATOS CONECTADA")
    } catch (error) {
        console.log(error)
    }
}