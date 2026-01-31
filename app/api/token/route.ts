import { NextRequest, NextResponse } from 'next/server'

const GRU_TOKEN_ADDRESS = 'HXU8HiXKeMBTZ9QCSxWrdGySBhbHeJLhGbY6b4z6BAGS'

export async function GET(request: NextRequest) {
  try {
    // Try Jupiter API first
    try {
      const jupiterResponse = await fetch(
        `https://api.jup.ag/price/v2?ids=${GRU_TOKEN_ADDRESS}`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )
      
      if (jupiterResponse.ok) {
        const jupiterData = await jupiterResponse.json()
        if (jupiterData.data?.[GRU_TOKEN_ADDRESS]?.price) {
          return NextResponse.json({
            price: jupiterData.data[GRU_TOKEN_ADDRESS].price,
            priceChange24h: 0,
            source: 'Jupiter',
            lastUpdated: new Date().toISOString()
          })
        }
      }
    } catch (error) {
      console.warn('Jupiter API failed:', error)
    }

    // Try Birdeye API as fallback
    try {
      const birdeyeResponse = await fetch(
        `https://public-api.birdeye.so/public/price?address=${GRU_TOKEN_ADDRESS}`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )
      
      if (birdeyeResponse.ok) {
        const birdeyeData = await birdeyeResponse.json()
        if (birdeyeData.data?.value) {
          return NextResponse.json({
            price: birdeyeData.data.value,
            priceChange24h: birdeyeData.data.priceChange24h || 0,
            source: 'Birdeye',
            lastUpdated: new Date().toISOString()
          })
        }
      }
    } catch (error) {
      console.warn('Birdeye API failed:', error)
    }

    // Return mock data if all APIs fail
    return NextResponse.json({
      price: 0.000001234,
      priceChange24h: Math.random() * 10 - 5, // Random change between -5% and +5%
      source: 'Mock Data',
      lastUpdated: new Date().toISOString(),
      warning: 'Using simulated data - external APIs may be unavailable'
    })

  } catch (error) {
    console.error('Error fetching token data:', error)
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch token data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}