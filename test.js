import { dates } from './utils/dates'
import OpenAI from 'openai'

const tickersArr = []

const POLYGON_API_KEY = 'OidjByztI_Os8htOJ_PUBje408L5bAAp'
const OPENAI_API_KEY = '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'

      
const generateReportBtn = document.querySelector('.generate-report-btn')
generateReportBtn.addEventListener('click', fetchStockData)

document.getElementById('ticker-input-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const tickerInput = document.getElementById('ticker-input')
    if (tickerInput.value.length > 2) {
        generateReportBtn.disabled = false
        const newTickerStr = tickerInput.value
        tickersArr.push(newTickerStr.toUpperCase())
        tickerInput.value = ''
        renderTickers()
    } else {
        const label = document.getElementsByTagName('label')[0]
        label.style.color = 'red'
        label.textContent = 'You must add at least one ticker. A ticker is a 3 letter or more code for a stock. E.g TSLA for Tesla.'
    }
})

function renderTickers() {
    const tickersDiv = document.querySelector('.ticker-choice-display')
    tickersDiv.innerHTML = ''
    tickersArr.forEach((ticker) => {
        const newTickerSpan = document.createElement('span')
        newTickerSpan.textContent = ticker
        newTickerSpan.classList.add('ticker')
        tickersDiv.appendChild(newTickerSpan)
    })
}

const loadingArea = document.querySelector('.loading-panel')
const apiMessage = document.getElementById('api-message')

async function fetchStockData() {
    document.querySelector('.action-panel').style.display = 'none'
    loadingArea.style.display = 'flex'
    try {

        console.log('tickersArr: ', tickersArr);
        const stockData = await Promise.all(tickersArr.map(async (ticker) => {
            const url = `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/1/day/${dates.startDate}/${dates.endDate}?apiKey=${POLYGON_API_KEY}`
            const response = await fetch(url)
            const data = await response.text()
            const status = await response.status

            if (status === 200) {
                apiMessage.innerText = 'Creating report...'
                return data
            } else {
                loadingArea.innerText = 'There was an error fetching stock data.'
            }
        }))

        console.log('fetchStockData stockData: ', stockData);
        fetchReport(stockData.join(''))
        //console.log('tickersArr.join(): ',tickersArr.join(','));
        //fetchReport(tickersArr.join(','))

    } catch(err) {
        loadingArea.innerText = 'There was an error fetching stock data.'
        console.error('error: ', err)
    }
}

async function fetchReport(data) {
    /** AI goes here **/

    console.log('fetchReport data: ', data);
    let output = ''
    const messages = [
        {
            role: 'system',
             content: 'You are a trading guru. Given data on share prices over the past 3 days, write a report of no more than 150 words describing the stocks performance and recommending whether to buy, hold or sell. Use the examples provided between ### to set the style of your response.'
        },
        {
            role: 'user',
            content:`${data}
            ###
            OK baby, hold on tight! You are going to haate this! Over the past three days, Tesla (TSLA) shares have plummetted. The stock opened at $223.98 and closed at $202.11 on the third day, with some jumping around in the meantime. This is a great time to buy, baby! But not a great time to sell! But I'm not done! Apple (AAPL) stocks have gone stratospheric! This is a seriously hot stock right now. They opened at $166.38 and closed at $182.89 on day three. So all in all, I would hold on to Tesla shares tight if you already have them - they might bounce right back up and head to the stars! They are volatile stock, so expect the unexpected. For APPL stock, how much do you need the money? Sell now and take the profits or hang on and wait for more! If it were me, I would hang on because this stock is on fire right now!!! Apple are throwing a Wall Street party and y'all invited!
            ###
            ###
            Apple (AAPL) is the supernova in the stock sky – it shot up from $150.22 to a jaw-dropping $175.36 by the close of day three. We’re talking about a stock that’s hotter than a pepper sprout in a chilli cook-off, and it’s showing no signs of cooling down! If you’re sitting on AAPL stock, you might as well be sitting on the throne of Midas. Hold on to it, ride that rocket, and watch the fireworks, because this baby is just getting warmed up! Then there’s Meta (META), the heartthrob with a penchant for drama. It winked at us with an opening of $142.50, but by the end of the thrill ride, it was at $135.90, leaving us a little lovesick. It’s the wild horse of the stock corral, bucking and kicking, ready for a comeback. META is not for the weak-kneed So, sugar, what’s it going to be? For AAPL, my advice is to stay on that gravy train. As for META, keep your spurs on and be ready for the rally.
            ###
            `
        }
    ]

    try {
            const openai = new OpenAI({
                'apiKey': OPENAI_API_KEY,
                dangerouslyAllowBrowser: true
            })

            const response = await openai.responses.create({
                model: 'gpt-3.5-turbo',
                temperature: 1.2, //how creative/random it is
                //max_tokens: 16, //limit output to save credit/token cost, default infinite
                //presence_penalty: 1,
                frequency_penalty: 0,
                input: messages
            })
            console.log('fetchReport response: ', response);
            // output = response.choices[0].message.content
            // renderReport(response.choices[0].message.content)
            output = response.output_text
            renderReport(output)


        } catch (err) {
            console.log('Error:', err)
            loadingArea.innerText = 'Unable to access AI. Please refresh and try again'
    }

}

function renderReport(output) {
    loadingArea.style.display = 'none'
    const outputArea = document.querySelector('.output-panel')
    const report = document.createElement('p')
    outputArea.appendChild(report)
    report.textContent = output
    outputArea.style.display = 'flex'
}