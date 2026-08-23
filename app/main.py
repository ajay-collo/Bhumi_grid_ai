import ollama

def bhumigrid_ai(user_question):
    # 1. Call the local Ollama Llama 3.2 model
    response = ollama.chat(
        model='llama3.2',
        messages=[
            # System - Setting up the AI's persona in Marathi for users
            {
                'role': 'system', 
                'content': 'तू BhumiGrid चा AI असिस्टंट आहेस. जमिनीचे नियम, सातबारा आणि शेतीविषयक प्रश्नांची उत्तरे फक्त आणि फक्त मराठीत खूप सोप्या भाषेत दे.'
            },
            # User's Question
            {
                'role': 'user', 
                'content': user_question
            }
        ]
    )
    
    # 2. Return the text content from the AI response
    return response['message']['content']

# 3. Main program execution loop
if __name__ == "__main__":
    print(" Welcome to BhumiGrid AI Backend! (Type 'exit' to quit) \n")
    
    while True:
        # Get input from the user
        question = input("Ask BhumiGrid AI: ")
        
        # Check if the user wants to close the program
        if question.lower() == 'exit':
            print("Thank you for using BhumiGrid! Goodbye! 👋")
            break
            
        print("\nThinking... 🤔")
        
        # Fetch answer from the AI model
        answer = bhumigrid_ai(question)
        
        print(f"\nBhumiGrid AI:\n{answer}\n")
        print("-" * 50)