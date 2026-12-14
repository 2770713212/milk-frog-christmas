export const offline=document.querySelector('meta[name="frog-gift"]')?.content
export const asset=name=>window.frogFiles?.[name]??(import.meta.env.BASE_URL+name)
