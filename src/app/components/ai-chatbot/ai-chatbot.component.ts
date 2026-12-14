import { Component, ElementRef, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface AppointmentData {
  ownerName?: string;
  phoneNumber?: string;
  address?: string;

  petName?: string;
  petType?: string;
  breed?: string;
  gender?: string;
  age?: string;

  appointmentDate?: string;
  appointmentTime?: string;

  reasonForVisit?: string;
  remarks?: string;
}

interface AIResponse {
  success: boolean;
  message: string;

  data: {
    type: string;
    answer: string;

    shouldBookAppointment: boolean;
    readyToBook: boolean;

    appointment?: AppointmentData;
  };
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  time: Date;
}

@Component({
  selector: 'app-ai-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-chatbot.component.html',
})
export class AiChatbotComponent {
  @ViewChild('scrollContainer')
  private scrollContainer!: ElementRef<HTMLDivElement>;

  // Set your API base URL here or import from environment (e.g., environment.apiUrl)
  private readonly apiUrl = 'https://pets.codeinfinitynepal.com';

  isOpen = false;
  isTyping = false;
  message = '';
  messages: ChatMessage[] = [];
  appointmentData: AppointmentData | null = null;
  showBookingConfirmation = false;

  constructor(private http: HttpClient) {
    this.addWelcomeMessage();
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.scrollToBottom();
    }
  }

  addWelcomeMessage(): void {
    this.messages.push({
      sender: 'ai',
      text:
        "Hello! 👋 I'm Divine Veterinary Clinic's pet assistant. " +
        'I can help you with vaccination, pet care, clinic information, ' +
        'and OPD appointments. How can I help you today?',
      time: new Date(),
    });
  }

  askQuickQuestion(question: string): void {
    this.message = question;
    this.sendMessage();
  }

  sendMessage(): void {
    const text = this.message.trim();

    if (!text || this.isTyping) {
      return;
    }

    this.messages.push({
      sender: 'user',
      text: text,
      time: new Date(),
    });

    this.message = '';
    this.scrollToBottom();
    this.isTyping = true;

    this.http
      .post<AIResponse>(`${this.apiUrl}/api/AI/chat`, { message: text })
      .subscribe({
        next: (response) => {
          this.isTyping = false;
          if (!response || !response.success) {
            this.addAIMessage(
              response?.message || 'Sorry, I could not process that request.',
            );
            this.scrollToBottom();
            return;
          }
          // Handle success...
        },
        error: (error) => {
          console.error('AI error:', error);
          this.isTyping = false;

          // Check if the server returned a quota/rate limit error
          if (
            error.status === 429 ||
            error.error?.message?.includes('RESOURCE_EXHAUSTED')
          ) {
            this.addAIMessage(
              '⏳ The AI rate limit has been reached. Please wait a minute and try again.',
            );
          } else {
            this.addAIMessage('Sorry, something went wrong. Please try again.');
          }

          this.scrollToBottom();
        },
      });
  }

  addAIMessage(text: string): void {
    this.messages.push({
      sender: 'ai',
      text: text,
      time: new Date(),
    });
  }

  confirmBooking(): void {
    if (!this.appointmentData) {
      return;
    }

    this.isTyping = true;

    this.http
      .post(`${this.apiUrl}/api/Appointment/book`, this.appointmentData)
      .subscribe({
        next: () => {
          this.isTyping = false;
          this.showBookingConfirmation = false;
          this.appointmentData = null;

          this.addAIMessage(
            '✅ Your OPD appointment has been booked successfully. ' +
              'Thank you for choosing Divine Veterinary Clinic!',
          );

          this.scrollToBottom();
        },
        error: (error) => {
          console.error('Appointment booking error:', error);
          this.isTyping = false;
          this.addAIMessage(
            'I could not complete the appointment booking. ' +
              'Please check the details and try again.',
          );
          this.scrollToBottom();
        },
      });
  }

  cancelBooking(): void {
    this.showBookingConfirmation = false;
    this.appointmentData = null;
    this.addAIMessage('No problem. The appointment was not booked.');
    this.scrollToBottom();
  }

  handleEnter(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    // Allow Shift + Enter for new lines
    if (keyboardEvent.shiftKey) {
      return;
    }

    keyboardEvent.preventDefault();

    // Extract latest value directly from target DOM element to prevent sync lag
    const target = keyboardEvent.target as HTMLTextAreaElement;
    if (target && target.value) {
      this.message = target.value;
    }

    this.sendMessage();
  }

  scrollToBottom(): void {
    setTimeout(() => {
      if (this.scrollContainer?.nativeElement) {
        this.scrollContainer.nativeElement.scrollTop =
          this.scrollContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  trackMessage(index: number, message: ChatMessage): string {
    return `${message.sender}-${index}-${message.time.getTime()}`;
  }
}
