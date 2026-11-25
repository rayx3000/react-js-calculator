import React from 'react'
import Header from './components/Header/Header'
import Calculator from './components/Calculator/Calculator'
import Footer from './components/Footer/Footer'
import './App.scss'

const App = () => {
  return (
    <div className='app'>
      <Header />
      <Calculator />
      <Footer />
    </div>
  )
}

export default App