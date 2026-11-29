import './theme'
import { createAccountScreen } from './screens/account'
import { createCatalogScreen } from './screens/catalog'
import { createModulesScreen } from './screens/modules'

export function createApplication() {
  return UITabs({
    account: { label: 'Кабинет', screen: createAccountScreen() },
    catalog: { label: 'Курсы', screen: createCatalogScreen() },
    modules: { label: 'Модули', screen: createModulesScreen() },
  }).named('application')
}
