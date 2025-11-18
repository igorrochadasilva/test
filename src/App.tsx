import React, { useContext, useEffect, useState } from 'react'
import type { ApiResponse, User } from './types/users'

interface ThemeContextType {
  theme: string
  toggleTheme: () => void
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined)

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState('light')
  const value = {
    theme,
    toggleTheme: () => setTheme(theme === 'light' ? 'dark' : 'light'),
  }
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
function UserList({ users, setUsers, onDelete }: { users: User[]; setUsers: React.Dispatch<React.SetStateAction<User[]>>; onDelete: (userEmail: string) => void }) {
  const [loading, setLoading] = useState<boolean>(false)
  const [page, setPage] = useState<number>(0)

  const fetchUsers = async () => {
    setLoading(true)
    const response = await fetch(`https://randomuser.me/api?page=${page}`)
    const data: ApiResponse = await response.json()
    const { results } = data
    console.log('[fetchUsers] data', data)
    setUsers((prevUsers) => [...prevUsers, ...results])
    setLoading(false)
  }

  useEffect(() => {
    fetchUsers()
  }, [page])
  
  const handleLoadMore = () => {
    setPage((prevPage) => prevPage + 1)
  }
  
  console.log('[UserList] users', users)
  return (
    <div>
      <h2>Lista de Usuários</h2>
      {users.map((user, index) => (
        <UserCard key={`${index}-${user.email}`} user={user} onDelete={() => onDelete(user.email)} />
      ))}
      {loading && <p>Carregando...</p>}
      <button onClick={handleLoadMore}>Carregar Mais</button>
    </div>
  )
}
function UserCard({ user, onDelete }: { user: User; onDelete: (email: string) => void }) {
  const context = useContext(ThemeContext)
  const theme = context?.theme || 'light'
  const formattedDate = formatComplexDate(user?.registered?.date)
  return (
    <div className={`card card-${theme}`}>
      <h3 className={`card-title card-title-${theme}`}>
        {user.name.first} {user.name.last}
      </h3>
      <p className={`card-email card-email-${theme}`}>{user.email}</p>
      <p>Cadastrado em: {formattedDate}</p>
      <button onClick={() => onDelete(user.email)}>Deletar</button>
    </div>
  )
}

function formatComplexDate(date: string) {
  console.log('Formatando data...')
  let result = date
  for (let i = 0; i < 100000; i++) {
    result = new Date(date).toLocaleDateString()
  }
  return result
}
function UserForm({ onSubmit }: { onSubmit: (data: User) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.email && formData.password) {
      onSubmit(formData as unknown as User)
      setFormData({ name: '', email: '', password: '' })
    }
  }
  return (
    <form onSubmit={handleSubmit}>
      <input name="name" value={formData.name} onChange={handleChange} placeholder="Nome" />
      <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" />
      <input name="password" value={formData.password} onChange={handleChange} placeholder="Senha" />
      <button type="submit">Cadastrar</button>
    </form>
  )
}
function Timer() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    setInterval(() => {
      setSeconds(seconds + 1)
    }, 1000)
  }, [])
  return <div>Tempo: {seconds}s</div>
}
function SearchBar({ onSearch }: { onSearch: (query: string) => void }) {
  const [query, setQuery] = useState('')
  useEffect(() => {
    onSearch(query)
  }, [query])
  return <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar..." />
}
function App() {
  const [showUsers, setShowUsers] = useState<boolean>(true)
  const [userCount, setUserCount] = useState<number>(0)
  const [users, setUsers] = useState<User[]>([])

  const handleFormSubmit = (data: User) => {
    setUsers([...users, data])
  }

  const handleDelete = (userEmail: string) => {
    setUsers((prevUsers) => prevUsers.filter((u) => u.email !== userEmail))
  }

  useEffect(() => {
    setUserCount(users.length)
  }, [users])

  return (
    <ThemeProvider>
      <div className="app">
        <h1>Gerenciador de Usuários</h1>
        <p>Total: {userCount} usuários</p>
        <button onClick={() => setShowUsers(!showUsers)}>Toggle Lista</button>
        {showUsers && <UserList users={users} setUsers={setUsers} onDelete={handleDelete} />}
        {/* {false && <Timer />} */}
        <UserForm onSubmit={handleFormSubmit} />
      </div>
    </ThemeProvider>
  )
}
export default App
