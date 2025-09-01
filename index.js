import OpenAI from 'openai'

// Send message with button click
document.getElementById('send-button').addEventListener('click', (e) => {
    e.preventDefault();
    console.log('send-button clicked');
    checkMessage();
});


 // Send message on Enter key press
document.getElementById('messageInput').addEventListener('keypress', function(e) {
            //e.preventDefault();
            if (e.key === 'Enter') {
                console.log('Enter key pressed');
                checkMessage();
            }
});

// must entered text at least 1 character
// max limit of 100 characters
function checkMessage() {
    const msgInput = document.getElementById('messageInput') // Get user message
    const msgUser = msgInput.value
    const language = document.querySelector('input[name="language"]:checked').value // Get selected language

    //console.log('checkMessage typeof msgInput', typeof msgInput);
    if(msgUser.trim() !== '') {

        if(msgUser.length > 100) {
            alert('Please limit your message to 100 characters.');
            msgInput.value = '';
            return;
        }
        console.log('the message', msgUser)
        console.log('the language', language)
        sendMessage(msgInput, language);

    } else{
        console.log('Empty message or language not selected');
    }
}

async function sendMessage(msgInput, language) {

    //console.log('sendMessage typeof msgInput', typeof msgInput);
    const chatMessages = document.getElementById('chatMessages') //to build the chat content
    const inputVal = msgInput.value.trim()
    const msgArr = {language: language, text: inputVal}

        // create chat completion using OPENAI
        try {

            const url = 'https://openai-aig.jphilava.workers.dev'
            const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({'language': language, 'text': inputVal})
            })

            const responseOut = await response.json();
            console.log('the response:', response);
            console.log('the data:', responseOut);

            // Add user message
                const userMessage = document.createElement('div');
                userMessage.className = 'message user-message';
                userMessage.textContent = msgInput.value;
                chatMessages.appendChild(userMessage);
                
         
                // Chatbot response
                    const botMessage = document.createElement('div');
                    botMessage.className = 'message bot-message';
                    
                    // Simple translation simulation
                    /*
                    let translation = '';
                    if (language === 'french') {
                        translation = 'Bonjour! (This would be translated to French)';
                    } else if (language === 'spanish') {
                        translation = '¡Hola! (This would be translated to Spanish)';
                    } else if (language === 'lao') {
                        translation = 'ສະບາຍດີ! (This would be translated to Lao)';
                    } */

                    // adding/appending to the text area continuously
                    botMessage.textContent = responseOut;
                    chatMessages.appendChild(botMessage);
                    
                    // Scroll to bottom
                    chatMessages.scrollTop = chatMessages.scrollTop + 1000;
          
                
                // Clear input field (must be an object)
                msgInput.value = ''

                


        } catch (error) {
            console.error('Error creating chat completion:', error);
            throw new Error(`Worker Error: ${error.message}`)
        }
       
               
            
}
