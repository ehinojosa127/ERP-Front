type SingletonConstructor<TInstance extends SingletonBase> = new () => TInstance

/**
 * Base de todos los use cases. Garantiza una única instancia por clase y evita
 * que los services creen instancias manuales repetidas.
 */
export abstract class SingletonBase {
  private static readonly instances = new Map<
    SingletonConstructor<SingletonBase>,
    SingletonBase
  >()

  static getInstance<TInstance extends SingletonBase>(
    this: SingletonConstructor<TInstance>,
  ): TInstance {
    const registry = SingletonBase.instances
    const key = this as unknown as SingletonConstructor<SingletonBase>
    const existing = registry.get(key)

    if (existing) {
      return existing as TInstance
    }

    const created = new this()
    registry.set(key, created)

    return created
  }
}
