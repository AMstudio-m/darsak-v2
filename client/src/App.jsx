import React, { useState, useEffect } from 'react'
import { Router, Route, Switch, Redirect, useLocation } from 'wouter'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Course from './pages/Course.jsx'
import Chat from './pages/Chat.jsx'
import Navbar from './components/Navbar.jsx'

function PrivateRoute({ component: Component, user, ...props }) {
  if (!user) return <Redirect to="/login" />
  return <Component user={user} {...props} />
}

export default function App() {
  const [user, setUser] = useState(undefined) // undefined = loading, null = not logged in
  const [location] = useLocation()

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => setUser(data))
      .catch(() => setUser(null))
  }, [])

  if (user === undefined) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div className="spinner" />
      </div>
    )
  }

  const showNav = user && location !== '/login'

  return (
    <Router>
      {showNav && <Navbar user={user} onLogout={() => setUser(null)} />}
      <Switch>
        <Route path="/login">
          {user ? <Redirect to="/dashboard" /> : <Login />}
        </Route>
        <Route path="/dashboard">
          <PrivateRoute component={Dashboard} user={user} />
        </Route>
        <Route path="/course/:id">
          {(params) => <PrivateRoute component={Course} user={user} courseId={params.id} />}
        </Route>
        <Route path="/chat">
          <PrivateRoute component={Chat} user={user} />
        </Route>
        <Route>
          <Redirect to={user ? '/dashboard' : '/login'} />
        </Route>
      </Switch>
    </Router>
  )
}
