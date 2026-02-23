import './App.css';
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
const query = gql`
  query ExampleQuery($data1: ID!) {
    getTodos {
      id,
      completed,
      title,
      userId,
      user {
        email
        name
      }
    }
    getUsers {
      id,
      email,
      name,
      username,
    }
    getUser(userId: $data1) {
      name
    }
}
`;

function App() {
  const { data, loading, error } = useQuery(query, {
    variables: { data1: "1" }
  });

  if (loading) return <h1>Loading...</h1>;

  if (error) return <h1>Error: {error.message}</h1>;

  return (
    <div className="App">
      <table>
        <tbody>
          {data.getTodos.map((todo) => (
            <tr key={todo.id}>
              <td>{todo.title}</td>
              <td>{todo?.user?.name || "No User"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
