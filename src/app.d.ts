// See https://kit.svelte.dev/docs/types#app
import type { Action } from '#lib/ui/navbar/commands/actions.svelte.ts'
import type { Component } from 'svelte'

// for information about these interfaces
declare global {
  namespace App {
    // interface Error {}
    interface Locals {
      instance?: string
    }
    interface PageData {
      slots?: {
        sidebar?: {
          component?: Component<any, any, any>
          props?: any
        }
      }
      contextual?: {
        actions?: Action[]
      }
    }
    interface PageState {
      openImage?: string
      openModals?: string[]
    }
    // interface Platform {}
  }
  const __VERSION__: string
}

declare module 'markdown-it-sub'
declare module 'markdown-it-sup'
