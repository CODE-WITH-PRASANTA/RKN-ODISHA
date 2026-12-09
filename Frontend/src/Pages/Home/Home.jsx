import React from 'react'
import HomeMain from '../../Components/HomeMain/HomeMain'
import HomeTwo from '../../Components/HomeTwo/HomeTwo'
import HomeThree from '../../Components/HomeThree/HomeThree'
import HomeFour from '../../Components/HomeFour/HomeFour'
import HomeFive from '../../Components/HomeFive/HomeFive'
import HomeLatest from '../../Components/HomeLatest/HomeLatest'
import HomeLive from '../../Components/HomeLive/HomeLive'

const Home = () => {
  return (
    <div>
      <HomeMain/>
      <HomeTwo/>
      <HomeThree/>
      <HomeFour/>
      <HomeFive/>
      <HomeLive/>
      <HomeLatest/>
    </div>
  )
}

export default Home