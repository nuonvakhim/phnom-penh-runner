/** Reuses objects instead of creating and discarding them during play. */
export class ObjectPool {
  #create;
  #free = [];

  constructor(create) {
    this.#create = create;
  }

  acquire() {
    return this.#free.pop() ?? this.#create();
  }

  release(item) {
    this.#free.push(item);
  }
}
