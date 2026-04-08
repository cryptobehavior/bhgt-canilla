import * as React from 'react'
import { Switch, Route, Redirect } from 'react-router-dom'

import { SignInPage } from '../SignInPage'
import { ContentStudioPage } from '../ContentStudio'

import { locations } from '../../locations'
import { FaucetPage } from '..//FaucetPage'

import { Props } from './Routes.types'

const Routes = ({ isConnected }: Props) => {
  return (
    <Switch>
      {/* Content Studio is always accessible — no wallet required */}
      <Route exact path={locations.contentStudio()} component={ContentStudioPage} />

      {!isConnected ? (
        <>
          <Route exact path={locations.signIn()} component={SignInPage} />
          <Redirect to={locations.signIn()} />
        </>
      ) : (
        <>
          <Route exact path={locations.root()} component={FaucetPage} />
          <Route exact path={locations.faucet()} component={FaucetPage} />
          <Redirect to={locations.root()} />
        </>
      )}
    </Switch>
  )
}

export default Routes
