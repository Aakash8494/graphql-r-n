const express = require("express");
const { ApolloServer } = require("@apollo/server");
const { expressMiddleware } = require("@as-integrations/express4");
const cors = require("cors");
const axios = require("axios");
const { TODOS } = require("./todos");
const { USERS } = require("./users");

async function startServer() {
    const app = express();

    // 1. Initialize Apollo Server with Type Definitions and Resolvers
    const server = new ApolloServer({
        typeDefs: /* GraphQL */`
            type User {
                id: ID!
                name: String!
                username: String!
                email: String!
            }

            type Todo {
                id: ID!
                title: String!
                completed: Boolean
                userId: ID!
                user: User
            }

            type Query {
                getTodos: [Todo]
                getUsers: [User]
                getUser(userId: ID!): User
            }
        `,
        resolvers: {
            Todo: {
                user: ({ userId }) => {
                    const foundUser = USERS.find((user) => String(user.id) === String(userId));

                    if (!foundUser) {
                        console.warn(`User with ID ${userId} not found for this Todo!`);
                        return null;
                    }

                    return foundUser;
                }
            },
            Query: {
                getTodos: () => TODOS,
                getUsers: () => USERS,
                getUser: (_, { userId }) => {
                    const foundUser = USERS.find((user) => String(user.id) === String(userId));

                    if (!foundUser) {
                        console.warn(`User with ID ${userId} not found!`);
                        return null;
                    }

                    return foundUser;
                }
            }
        },
    });


    // 2. You MUST start Apollo Server before applying middleware
    await server.start();

    // 3. MIDDLEWARE ORDER (CRITICAL)
    // First: Handle Cross-Origin requests
    app.use(cors());

    // Second: Parse JSON bodies. Apollo 4 REQUIRES this to be BEFORE expressMiddleware
    app.use(express.json());

    // Third: Mount Apollo Middleware
    // This is where the /graphql endpoint is defined
    app.use("/graphql", expressMiddleware(server));

    // 4. Start the Express server
    const PORT = 8081;
    app.listen(PORT, () => {
        console.log(`🚀 Server running at http://localhost:${PORT}/graphql`);
    });
}

startServer().catch(err => console.error("Server failed to start:", err));