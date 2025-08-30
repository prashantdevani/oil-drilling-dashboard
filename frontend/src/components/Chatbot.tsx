import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Card,
  TextInput,
  Button,
  ScrollArea,
  Text,
  Stack,
  Title,
  Avatar,
  Group,
  Loader,
} from "@mantine/core";
import { IconSend, IconRobot, IconUser } from "@tabler/icons-react";
import { ChatMessage } from "../types";
import { chatService } from "../services/api";
import { v4 as uuidv4 } from "uuid";

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: uuidv4(),
      content:
        "Hello! I'm your AI assistant for oil drilling data analysis. How can I help you today?",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: uuidv4(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await chatService.sendMessage(inputValue);

      const botMessage: ChatMessage = {
        id: uuidv4(),
        content: response,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: uuidv4(),
        content:
          "I'm sorry, I'm having trouble responding right now. Please try again later.",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card
      className="h-full flex flex-col md:h-[calc(100%-297px)]"
    >
      <Box className="border-b border-gray-200 p-4">
        <Title order={3} className="text-gray-800 flex items-center gap-2">
          <IconRobot size={24} className="text-blue-600" />
          AI Assistant
        </Title>
      </Box>

      <ScrollArea
        className="flex-1 p-4"
        viewportRef={scrollAreaRef}
        style={{ minHeight: "400px", flexGrow: 1 }}
      >
        <Stack gap="md">
          {messages.map((message) => (
            <Box key={message.id}>
              <Group gap="sm" align="flex-start">
                <Avatar
                  color={message.isUser ? "blue" : "green"}
                  size="sm"
                  className="mt-1"
                >
                  {message.isUser ? (
                    <IconUser size={16} />
                  ) : (
                    <IconRobot size={16} />
                  )}
                </Avatar>
                <Box className="flex-1">
                  <Card
                    p="md"
                    className={`${
                      message.isUser
                        ? "bg-blue-50 border-blue-200"
                        : "bg-gray-50 border-gray-200"
                    } max-w-[80%] ${message.isUser ? "ml-auto" : ""}`}
                  >
                    <Text size="sm" className="whitespace-pre-wrap">
                      {message.content}
                    </Text>
                    <Text size="xs" c="dimmed" className="mt-2">
                      {formatTime(message.timestamp)}
                    </Text>
                  </Card>
                </Box>
              </Group>
            </Box>
          ))}
          {isLoading && (
            <Group gap="sm" align="flex-start">
              <Avatar color="green" size="sm" className="mt-1">
                <IconRobot size={16} />
              </Avatar>
              <Card p="md" className="bg-gray-50 border-gray-200">
                <Group gap="sm">
                  <Loader size="sm" />
                  <Text size="sm" c="dimmed">
                    AI is thinking...
                  </Text>
                </Group>
              </Card>
            </Group>
          )}
        </Stack>
      </ScrollArea>

      <Box className="border-t border-gray-200 p-4">
        <Group gap="sm">
          <TextInput
            placeholder="Ask me about your drilling data..."
            value={inputValue}
            onChange={(event) => setInputValue(event.currentTarget.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
            disabled={isLoading}
          />
          <Button
            onClick={sendMessage}
            disabled={!inputValue.trim() || isLoading}
            leftSection={<IconSend size={16} />}
          >
            Send
          </Button>
        </Group>
      </Box>
    </Card>
  );
};

export default Chatbot;
