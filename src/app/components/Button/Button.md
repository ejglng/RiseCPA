# Button Usage

```jsx
<Button
    varient={primary | secondary | outline | ghost | danger}
    size={small | medium | block}
    click={function example() {
        return "onClick()";
    }}
    ...props
>
    {children}
</Button>
```

Default: `varient=primary, size=medium`

Images/icons sizes are corresponding to the size; small should have 12px icons/images, medium should have 16px icons/images

Available props: `button--sharp-corners, button--extend-width`
